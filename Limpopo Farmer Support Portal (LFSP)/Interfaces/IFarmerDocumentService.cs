using Limpopo_Farmer_Support_Portal__LFSP_.Models.DTOs.Document;
using Limpopo_Farmer_Support_Portal__LFSP_.Models.Enum;

namespace Limpopo_Farmer_Support_Portal__LFSP_.Interfaces
{
    public interface IFarmerDocumentService
    {
        Task<FarmerDocumentDto> UploadAsync(int farmerId, FarmerDocumentType docType, IFormFile file);
        Task<List<FarmerDocumentDto>> GetByFarmerAsync(int farmerId);
        Task<FarmerDocumentDto?> GetByIdAsync(int documentId);
        Task<Stream> OpenReadAsync(int documentId);
        Task DeleteAsync(int documentId);
    }
}
