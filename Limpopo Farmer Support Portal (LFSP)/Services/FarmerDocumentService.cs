using Limpopo_Farmer_Support_Portal__LFSP_.Data;
using Limpopo_Farmer_Support_Portal__LFSP_.Interfaces;
using Limpopo_Farmer_Support_Portal__LFSP_.Models.DTOs.Document;
using Limpopo_Farmer_Support_Portal__LFSP_.Models.Entities;
using Limpopo_Farmer_Support_Portal__LFSP_.Models.Enum;
using System.Text.RegularExpressions;
using Microsoft.EntityFrameworkCore;

namespace Limpopo_Farmer_Support_Portal__LFSP_.Services
{
    public class FarmerDocumentService : IFarmerDocumentService
    {
        private const long MaxFileBytes = 5 * 1024 * 1024;
        private const int MaxDocumentsPerFarmer = 10;

       
        private static readonly Dictionary<string, string> ContentTypes =
            new(StringComparer.OrdinalIgnoreCase)
            {
                [".pdf"] = "application/pdf",
                [".jpg"] = "image/jpeg",
                [".jpeg"] = "image/jpeg",
                [".png"] = "image/png",
            };

        private readonly ApplicationDbContext _context;
        private readonly IFileStorageService _storage;

        public FarmerDocumentService(ApplicationDbContext context, IFileStorageService storage)
        {
            _context = context;
            _storage = storage;
        }

        public async Task<FarmerDocumentDto> UploadAsync(int farmerId, FarmerDocumentType docType, IFormFile file)
        {
            if (!await _context.Farmers.AnyAsync(f => f.Id == farmerId))
                throw new KeyNotFoundException("Farmer not found.");

            // ArgumentException = "the input is bad" (controller returns 400).
            if (!Enum.IsDefined(docType))
                throw new ArgumentException("Unknown document type.");
            if (file.Length == 0)
                throw new ArgumentException("The file is empty.");
            if (file.Length > MaxFileBytes)
                throw new ArgumentException("The file is too large. The maximum size is 5 MB.");

            var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
            if (!ContentTypes.TryGetValue(extension, out var contentType))
                throw new ArgumentException("Only PDF, JPG and PNG files are accepted.");

            if (!await MatchesSignatureAsync(file, extension))
                throw new ArgumentException("The file's content does not match its type. Upload a real PDF, JPG or PNG.");

            // InvalidOperationException = "valid input, but a rule blocks it" (409).
            var existing = await _context.FarmerDocuments.CountAsync(d => d.FarmerId == farmerId);
            if (existing >= MaxDocumentsPerFarmer)
                throw new InvalidOperationException(
                    $"You can keep at most {MaxDocumentsPerFarmer} documents. Delete one first.");

            string storedName;
            await using (var stream = file.OpenReadStream())
                storedName = await _storage.SaveAsync(stream, extension);

            var document = new FarmerDocument
            {
                FarmerId = farmerId,
                FilePath = storedName,
                DocType = docType,
                OriginalFileName = SafeDisplayName(file.FileName),
                ContentType = contentType,
                SizeBytes = file.Length,
                UploadedAt = DateTime.UtcNow
            };

            _context.FarmerDocuments.Add(document);
            try
            {
                await _context.SaveChangesAsync();
            }
            catch
            {
                // Don't leave a file on disk with no database row pointing at it.
                _storage.Delete(storedName);
                throw;
            }

            return MapToDto(document);
        }

        public async Task<List<FarmerDocumentDto>> GetByFarmerAsync(int farmerId)
        {
            var documents = await _context.FarmerDocuments
                .Where(d => d.FarmerId == farmerId)
                .OrderByDescending(d => d.UploadedAt)
                .ToListAsync();

            return documents.Select(MapToDto).ToList();
        }

        public async Task<FarmerDocumentDto?> GetByIdAsync(int documentId)
        {
            var document = await _context.FarmerDocuments.FindAsync(documentId);
            return document == null ? null : MapToDto(document);
        }

        public async Task<Stream> OpenReadAsync(int documentId)
        {
            var document = await _context.FarmerDocuments.FindAsync(documentId)
                ?? throw new KeyNotFoundException("Document not found.");

            try
            {
                return _storage.OpenRead(document.FilePath);
            }
            catch (Exception ex) when (ex is FileNotFoundException or DirectoryNotFoundException)
            {
                // A row with no file, e.g. after a redeploy that lost the folder.
                throw new KeyNotFoundException("The file is no longer available.");
            }
        }

        public async Task DeleteAsync(int documentId)
        {
            var document = await _context.FarmerDocuments
                .Include(d => d.Farmer)
                .FirstOrDefaultAsync(d => d.Id == documentId)
                ?? throw new KeyNotFoundException("Document not found.");

            if (document.Farmer.Status != FarmerStatus.PendingVerification)
                throw new InvalidOperationException(
                    "Documents can't be removed once a farmer has been verified.");

            // Database first, file second: if the file delete fails we only have a
            // harmless orphan, instead of a row pointing at nothing.
            _context.FarmerDocuments.Remove(document);
            await _context.SaveChangesAsync();
            _storage.Delete(document.FilePath);
        }

        // Compares the first bytes of the file to what a real PDF/JPG/PNG starts with.
        private static async Task<bool> MatchesSignatureAsync(IFormFile file, string extension)
        {
            var buffer = new byte[8];
            await using var stream = file.OpenReadStream();
            var read = await stream.ReadAtLeastAsync(buffer, buffer.Length, throwOnEndOfStream: false);

            return extension switch
            {
                ".pdf" => read >= 4 && buffer[0] == 0x25 && buffer[1] == 0x50 && buffer[2] == 0x44 && buffer[3] == 0x46, // %PDF
                ".jpg" or ".jpeg" => read >= 3 && buffer[0] == 0xFF && buffer[1] == 0xD8 && buffer[2] == 0xFF,
                ".png" => read >= 8 && buffer.AsSpan(0, 8).SequenceEqual(new byte[] { 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A }),
                _ => false
            };
        }

        // Strips any folder part and control characters, and caps the length.
        private static string SafeDisplayName(string fileName)
        {
            var name = new string(Path.GetFileName(fileName).Where(c => !char.IsControl(c)).ToArray());
            if (name.Length == 0) return "document";
            return name.Length > 200 ? name[..200] : name;
        }

        private static FarmerDocumentDto MapToDto(FarmerDocument d) => new()
        {
            Id = d.Id,
            FarmerId = d.FarmerId,
            DocType = d.DocType,
            OriginalFileName = d.OriginalFileName,
            ContentType = d.ContentType,
            SizeBytes = d.SizeBytes,
            UploadedAt = d.UploadedAt
        };
    }
}
