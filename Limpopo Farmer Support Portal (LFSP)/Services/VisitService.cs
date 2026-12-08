using Limpopo_Farmer_Support_Portal__LFSP_.Data;
using Limpopo_Farmer_Support_Portal__LFSP_.Interfaces;
using Limpopo_Farmer_Support_Portal__LFSP_.Models.DTOs.Visit;
using Limpopo_Farmer_Support_Portal__LFSP_.Models.Entities;
using Limpopo_Farmer_Support_Portal__LFSP_.Models.Enum;
using Microsoft.EntityFrameworkCore;

namespace Limpopo_Farmer_Support_Portal__LFSP_.Services
{
    public class VisitService : IVisitService
    {
        private readonly ApplicationDbContext _context;

        public VisitService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<VisitResponseDto> CreateAsync(int officerId, CreateVisitDto dto)
        {
            var farmerExists = await _context.Farmers.AnyAsync(f => f.Id == dto.FarmerId);
            if (!farmerExists)
                throw new KeyNotFoundException("Farmer not found.");

            var officer = await _context.Users.FindAsync(officerId);
            if (officer == null || officer.Role == UserRole.Farmer)
                throw new UnauthorizedAccessException("Only an Extension Officer can log a visit.");

            var visit = new Visit
            {
                FarmerId = dto.FarmerId,
                OfficerId = officerId,
                VisitDate = dto.VisitDate,
                Notes = dto.Notes,
                Status = VisitStatus.Completed, // logging a visit that already happened; use Scheduled explicitly if you add a "plan a future visit" flow later
                CreatedAt = DateTime.UtcNow
            };

            _context.Visits.Add(visit);
            await _context.SaveChangesAsync();

            return await GetByIdAsync(visit.Id)
                ?? throw new InvalidOperationException("Visit was created but could not be reloaded.");
        }

        public async Task<VisitResponseDto?> GetByIdAsync(int visitId)
        {
            var visit = await _context.Visits
                .Include(v => v.Farmer).ThenInclude(f => f.User)
                .Include(v => v.Officer)
                .Include(v => v.Photos)
                .FirstOrDefaultAsync(v => v.Id == visitId);

            return visit == null ? null : MapToDto(visit);
        }

        public async Task<List<VisitResponseDto>> GetByFarmerAsync(int farmerId)
        {
            var visits = await _context.Visits
                .Include(v => v.Farmer).ThenInclude(f => f.User)
                .Include(v => v.Officer)
                .Include(v => v.Photos)
                .Where(v => v.FarmerId == farmerId)
                .OrderByDescending(v => v.VisitDate)
                .ToListAsync();

            return visits.Select(MapToDto).ToList();
        }

        public async Task<List<VisitResponseDto>> GetByOfficerAsync(int officerId)
        {
            var visits = await _context.Visits
                .Include(v => v.Farmer).ThenInclude(f => f.User)
                .Include(v => v.Officer)
                .Include(v => v.Photos)
                .Where(v => v.OfficerId == officerId)
                .OrderByDescending(v => v.VisitDate)
                .ToListAsync();

            return visits.Select(MapToDto).ToList();
        }

        public async Task<VisitResponseDto> MarkStatusAsync(int visitId, VisitStatus status)
        {
            var visit = await _context.Visits
                .Include(v => v.Farmer).ThenInclude(f => f.User)
                .Include(v => v.Officer)
                .Include(v => v.Photos)
                .FirstOrDefaultAsync(v => v.Id == visitId);

            if (visit == null)
                throw new KeyNotFoundException("Visit not found.");

            visit.Status = status;
            await _context.SaveChangesAsync();

            return MapToDto(visit);
        }

        public async Task AddPhotoAsync(int visitId, string filePath)
        {
            var visitExists = await _context.Visits.AnyAsync(v => v.Id == visitId);
            if (!visitExists)
                throw new KeyNotFoundException("Visit not found.");

            _context.VisitPhotos.Add(new VisitPhoto
            {
                VisitId = visitId,
                FilePath = filePath,
                UploadedAt = DateTime.UtcNow
            });

            await _context.SaveChangesAsync();
        }

        private static VisitResponseDto MapToDto(Visit visit)
        {
            return new VisitResponseDto
            {
                Id = visit.Id,
                FarmerId = visit.FarmerId,
                FarmerName = visit.Farmer?.User?.FullName ?? string.Empty,
                OfficerName = visit.Officer?.FullName ?? string.Empty,
                VisitDate = visit.VisitDate,
                Notes = visit.Notes,
                Status = visit.Status,
                PhotoUrls = visit.Photos?.Select(p => p.FilePath).ToList() ?? new List<string>()
            };
        }
    }
}