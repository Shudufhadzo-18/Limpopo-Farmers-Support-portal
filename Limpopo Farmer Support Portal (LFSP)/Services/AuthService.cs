using Limpopo_Farmer_Support_Portal__LFSP_.Data;
using Limpopo_Farmer_Support_Portal__LFSP_.Interfaces;
using Limpopo_Farmer_Support_Portal__LFSP_.Models.DTOs.Auth;
using Limpopo_Farmer_Support_Portal__LFSP_.Models.Entities;
using Limpopo_Farmer_Support_Portal__LFSP_.Models.Enum;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace Limpopo_Farmer_Support_Portal__LFSP_.Services
{
    public class AuthService : IAuthService
    {
        private readonly ApplicationDbContext _context;
        private readonly IConfiguration _configuration;
        public AuthService(ApplicationDbContext context, IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
        }

        public async Task<AuthResponseDto> RegisterFarmerAsync(RegisterFarmerDto dto){
            
            if (await _context.Users.AnyAsync(u => u.Email == dto.Email))
                throw new InvalidOperationException("Email is already registered.");

            if (await _context.Farmers.AnyAsync(f => f.IdNumber == dto.IdNumber))
                throw new InvalidOperationException("A farmer with this ID number is already registered.");

            var user = new User
            {
                Email = dto.Email,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
                FullName = dto.FullName,
                Phone = dto.Phone,
                Role = UserRole.Farmer, // hardcoded — never taken from the DTO
                CreatedAt = DateTime.UtcNow
            };
            _context.Users.Add(user);
            await _context.SaveChangesAsync(); // need user.Id before creating the Farmer row

            var farmer = new Farmer
            {
                UserId = user.Id,
                IdNumber = dto.IdNumber,
                DateOfBirth = dto.DateOfBirth,
                DistrictId = dto.DistrictId,
                Ward = dto.Ward,
                Address = dto.Address,
                Latitude = dto.Latitude,
                Longitude = dto.Longitude,
                LandTenure = dto.LandTenure,
                FarmSizeHectares = dto.FarmSizeHectares,
                RegistrationNumber = await GenerateRegistrationNumberAsync(),
                Status = FarmerStatus.PendingVerification,
                CreatedAt = DateTime.UtcNow
            };
            _context.Farmers.Add(farmer);
            await _context.SaveChangesAsync();

            return BuildAuthResponse(user, farmer.Id);
        }
        public async Task<AuthResponseDto> CreateStaffUserAsync(CreateStaffUserDto dto)
        {
            if (dto.Role == UserRole.Farmer)
                throw new InvalidOperationException("Farmers must self-register via the public registration endpoint.");

            if (await _context.Users.AnyAsync(u => u.Email == dto.Email))
                throw new InvalidOperationException("Email is already registered.");

            var user = new User
            {
                Email = dto.Email,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
                FullName = dto.FullName,
                Phone = dto.Phone,
                Role = dto.Role,
                CreatedAt = DateTime.UtcNow
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            return BuildAuthResponse(user, farmerId: null);
        }

        public async Task<AuthResponseDto> LoginAsync(LoginDto dto)
        {
            var user = await _context.Users
                .Include(u => u.Farmer)
                .FirstOrDefaultAsync(u => u.Email == dto.Email);

            if (user == null || !BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
                throw new UnauthorizedAccessException("Invalid email or password.");

            return BuildAuthResponse(user, user.Farmer?.Id);
        }

        private async Task<string> GenerateRegistrationNumberAsync()
        {
            var year = DateTime.UtcNow.Year;
            var countThisYear = await _context.Farmers
                .CountAsync(f => f.RegistrationNumber.StartsWith($"LIM-{year}-"));

            var sequence = (countThisYear + 1).ToString("D5"); // LIM-2026-00001
            return $"LIM-{year}-{sequence}";
        }

        private AuthResponseDto BuildAuthResponse(User user, int? farmerId)
        {
            var token = GenerateJwtToken(user);

            return new AuthResponseDto
            {
                Token = token,
                Email = user.Email,
                FullName = user.FullName,
                Role = user.Role,
                FarmerId = farmerId
            };
        }

        private string GenerateJwtToken(User user)
        {
            var claims = new List<Claim>
            {
                new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.Role, user.Role.ToString())
            };

            var key = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(_configuration["Jwt:Key"]!));
            var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: _configuration["Jwt:Issuer"],
                audience: _configuration["Jwt:Audience"],
                claims: claims,
                expires: DateTime.UtcNow.AddHours(8),
                signingCredentials: credentials
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}

    

