using Limpopo_Farmer_Support_Portal__LFSP_.Models.DTOs.Auth;

namespace Limpopo_Farmer_Support_Portal__LFSP_.Interfaces
{
    public interface IAuthService
    {
        Task<AuthResponseDto> RegisterFarmerAsync(RegisterFarmerDto dto);
        Task<AuthResponseDto> CreateStaffUserAsync(CreateStaffUserDto dto);
        Task<AuthResponseDto> LoginAsync(LoginDto dto);
    }
}
