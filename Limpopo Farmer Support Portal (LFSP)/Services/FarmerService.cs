using Limpopo_Farmer_Support_Portal__LFSP_.Data;
using Limpopo_Farmer_Support_Portal__LFSP_.Interfaces;
using Limpopo_Farmer_Support_Portal__LFSP_.Models.DTOs.Farmer;
using Limpopo_Farmer_Support_Portal__LFSP_.Models.Entities;
using Limpopo_Farmer_Support_Portal__LFSP_.Models.Enum;
using Microsoft.EntityFrameworkCore;
using System.Text.RegularExpressions;

namespace Limpopo_Farmer_Support_Portal__LFSP_.Services
{
    public class FarmerService : IFarmerService
    {
        private readonly ApplicationDbContext _context;

        public FarmerService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<FarmerResponseDto?> GetByIdAsync(int farmerId)
        {
            var farmer = await _context.Farmers
            .Include(f => f.User)
            .Include(f => f.District)
            .Include(f => f.Produce)
            .FirstOrDefaultAsync(f => f.Id == farmerId);

            return farmer == null ? null : MapToDto(farmer);
        }

        public async Task<FarmerResponseDto?> GetByUserIdAsync(int userId)
        {
            var farmer = await _context.Farmers
            .Include(f => f.User)
            .Include(f => f.District)
            .Include(f => f.Produce)
            .FirstOrDefaultAsync(f => f.UserId == userId);

            return farmer == null ? null : MapToDto(farmer);
        }

        public async Task<List<FarmerResponseDto>> GetByDistrictAsync(int districtId)
        {
            var farmers = await _context.Farmers
                .Include(f => f.User)
                .Include(f => f.District)
                .Include(f => f.Produce)
                .Where(f => f.DistrictId == districtId)
                .ToListAsync();

            return farmers.Select(MapToDto).ToList();
        }

        public async Task<List<FarmerResponseDto>> GetAllAsync()
        {
            var farmers = await _context.Farmers
            .Include(f => f.User)
            .Include(f => f.District)
            .Include(f => f.Produce)
            .ToListAsync();

            return farmers.Select(MapToDto).ToList();
        }

        public async Task<FarmerResponseDto> UpdateAsync(int farmerId, FarmerUpdateDto dto)
        {
            var farmer = await _context.Farmers
                .Include(f => f.User)
                .Include(f => f.District)
                .Include(f => f.Produce)
                .FirstOrDefaultAsync(f => f.Id == farmerId);

            if (farmer == null)
                throw new KeyNotFoundException("Farmer not found.");

            
            farmer.Address = dto.Address;
            farmer.Latitude = dto.Latitude;
            farmer.Longitude = dto.Longitude;
            farmer.FarmSizeHectares = dto.FarmSizeHectares;

            await _context.SaveChangesAsync();

            return MapToDto(farmer);
        }

        public async Task<FarmerResponseDto> VerifyFarmerAsync(int farmerId, int verifiedByOfficerId)
        {
            var farmer = await _context.Farmers
                .Include(f => f.User)
                .Include(f => f.District)
                .Include(f => f.Produce)
                .FirstOrDefaultAsync(f => f.Id == farmerId);

            if (farmer == null)
                throw new KeyNotFoundException("Farmer not found.");

            
            var verifier = await _context.Users.FindAsync(verifiedByOfficerId);
            if (verifier == null || verifier.Role == UserRole.Farmer)
                throw new UnauthorizedAccessException("Only an Extension Officer or Admin can verify a farmer.");

     
            var uploaded = await _context.FarmerDocuments
                .Where(d => d.FarmerId == farmerId)
                .Select(d => d.DocType)
                .Distinct()
                .ToListAsync();

            var required = new[] { FarmerDocumentType.IdCopy, FarmerDocumentType.ProofOfLandRights };
            var missing = required.Where(type => !uploaded.Contains(type)).ToList();

            if (missing.Count > 0)
            {
                
                var names = missing.Select(m => Regex.Replace(m.ToString(), "([a-z])([A-Z])", "$1 $2"));
                throw new InvalidOperationException($"Cannot verify yet. Missing: {string.Join(", ", names)}.");
            }

            farmer.Status = FarmerStatus.Verified;
            await _context.SaveChangesAsync();

            return MapToDto(farmer);
        }

        public async Task<FarmProduceDto> AddProduceAsync(int farmerId, FarmProduceDto dto)
        {
            var farmerExists = await _context.Farmers.AnyAsync(f => f.Id == farmerId);
            if (!farmerExists)
                throw new KeyNotFoundException("Farmer not found.");

            var produce = new FarmProduce
            {
                FarmerId = farmerId,
                Type = dto.Type,
                Name = dto.Name,
                QuantityOrArea = dto.QuantityOrArea
            };

            _context.FarmProduce.Add(produce);
            await _context.SaveChangesAsync();

            return new FarmProduceDto
            {
                Id = produce.Id,
                Type = produce.Type,
                Name = produce.Name,
                QuantityOrArea = produce.QuantityOrArea
            };
        }

        private static FarmerResponseDto MapToDto(Farmer farmer)
        {
            return new FarmerResponseDto
            {
                Id = farmer.Id,
                RegistrationNumber = farmer.RegistrationNumber,
                FullName = farmer.User?.FullName ?? string.Empty,
                IdNumber = farmer.IdNumber,
                DistrictName = farmer.District?.Name ?? string.Empty,
                Ward = farmer.Ward,
                Address = farmer.Address,
                Latitude = farmer.Latitude,
                Longitude = farmer.Longitude,
                LandTenure = farmer.LandTenure,
                FarmSizeHectares = farmer.FarmSizeHectares,
                Status = farmer.Status,
                Produce = farmer.Produce?.Select(p => new FarmProduceDto
                {
                    Id = p.Id,
                    Type = p.Type,
                    Name = p.Name,
                    QuantityOrArea = p.QuantityOrArea
                }).ToList() ?? new List<FarmProduceDto>()
            };
        }
    }
}