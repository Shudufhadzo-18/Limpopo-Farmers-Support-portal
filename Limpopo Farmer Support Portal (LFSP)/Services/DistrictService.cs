using Limpopo_Farmer_Support_Portal__LFSP_.Data;
using Limpopo_Farmer_Support_Portal__LFSP_.Interfaces;
using Limpopo_Farmer_Support_Portal__LFSP_.Models.Entities;
using Microsoft.EntityFrameworkCore;

namespace Limpopo_Farmer_Support_Portal__LFSP_.Services
{
    public class DistrictService : IDistrictService
    {
        private readonly ApplicationDbContext _context;

        public DistrictService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<List<District>> GetAllAsync()
        {
            return await _context.Districts
                .OrderBy(d => d.Name)
                .ToListAsync();
        }

        public async Task<Dictionary<int, int>> GetFarmerCountsByDistrictAsync()
        {
            return await _context.Farmers
                .GroupBy(f => f.DistrictId)
                .Select(g => new { DistrictId = g.Key, Count = g.Count() })
                .ToDictionaryAsync(x => x.DistrictId, x => x.Count);
        }
    }
}