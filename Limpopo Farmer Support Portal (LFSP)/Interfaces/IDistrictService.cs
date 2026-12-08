using Limpopo_Farmer_Support_Portal__LFSP_.Models.Entities;

namespace Limpopo_Farmer_Support_Portal__LFSP_.Interfaces
{
    public interface IDistrictService
    {
        Task<List<District>> GetAllAsync();
        Task<Dictionary<int, int>> GetFarmerCountsByDistrictAsync(); // districtId -> count, feeds the reporting dashboard
    }
}
