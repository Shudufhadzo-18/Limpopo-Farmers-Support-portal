using Limpopo_Farmer_Support_Portal__LFSP_.Models.DTOs.Farmer;

namespace Limpopo_Farmer_Support_Portal__LFSP_.Interfaces
{
    public interface IFarmerService
    {
        Task<FarmerResponseDto?> GetByIdAsync(int farmerId);
        Task<FarmerResponseDto?> GetByUserIdAsync(int userId); 
        Task<List<FarmerResponseDto>> GetByDistrictAsync(int districtId);
        Task<List<FarmerResponseDto>> GetAllAsync();
        Task<FarmerResponseDto> UpdateAsync(int farmerId, FarmerUpdateDto dto);
        Task<FarmerResponseDto> VerifyFarmerAsync(int farmerId, int verifiedByOfficerId);
        Task<FarmProduceDto> AddProduceAsync(int farmerId, FarmProduceDto dto);
    }
}
