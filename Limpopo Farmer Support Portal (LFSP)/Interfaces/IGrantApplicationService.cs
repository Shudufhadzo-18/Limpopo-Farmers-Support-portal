using Limpopo_Farmer_Support_Portal__LFSP_.Models.DTOs.GrantApplication;
using Limpopo_Farmer_Support_Portal__LFSP_.Models.Enum;

namespace Limpopo_Farmer_Support_Portal__LFSP_.Interfaces
{
    public interface IGrantApplicationService
    {
        Task<GrantApplicationResponseDto> SubmitAsync(int farmerId, CreateGrantApplicationDto dto);
        Task<GrantApplicationResponseDto?> GetByIdAsync(int applicationId);
        Task<List<GrantApplicationResponseDto>> GetByFarmerAsync(int farmerId);
        Task<List<GrantApplicationResponseDto>> GetByStatusAsync(ApplicationStatus status); // coordinator's review queue
        Task<GrantApplicationResponseDto> UpdateStatusAsync(int applicationId, int reviewerId, UpdateApplicationStatusDto dto);
        Task<List<ApplicationStatusHistoryDto>> GetHistoryAsync(int applicationId);
    }
}
