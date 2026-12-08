using Limpopo_Farmer_Support_Portal__LFSP_.Models.DTOs.Visit;
using Limpopo_Farmer_Support_Portal__LFSP_.Models.Enum;

namespace Limpopo_Farmer_Support_Portal__LFSP_.Interfaces
{
    public interface IVisitService
    {
        Task<VisitResponseDto> CreateAsync(int officerId, CreateVisitDto dto);
        Task<VisitResponseDto?> GetByIdAsync(int visitId);
        Task<List<VisitResponseDto>> GetByFarmerAsync(int farmerId);
        Task<List<VisitResponseDto>> GetByOfficerAsync(int officerId);
        Task<VisitResponseDto> MarkStatusAsync(int visitId, VisitStatus status);
        Task AddPhotoAsync(int visitId, string filePath);
    }
}
