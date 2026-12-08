using Limpopo_Farmer_Support_Portal__LFSP_.Data;
using Limpopo_Farmer_Support_Portal__LFSP_.Interfaces;
using Limpopo_Farmer_Support_Portal__LFSP_.Models.DTOs.GrantApplication;
using Limpopo_Farmer_Support_Portal__LFSP_.Models.Entities;
using Limpopo_Farmer_Support_Portal__LFSP_.Models.Enum;
using Microsoft.EntityFrameworkCore;

namespace Limpopo_Farmer_Support_Portal__LFSP_.Services
{
    public class GrantApplicationService : IGrantApplicationService
    {
        private readonly ApplicationDbContext _context;

        public GrantApplicationService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<GrantApplicationResponseDto> SubmitAsync(int farmerId, CreateGrantApplicationDto dto)
        {
            var farmer = await _context.Farmers.FindAsync(farmerId);
            if (farmer == null)
                throw new KeyNotFoundException("Farmer not found.");

            if (farmer.Status != FarmerStatus.Verified)
                throw new InvalidOperationException("Only verified farmers can submit a grant application.");

            
            var now = DateTime.UtcNow;

            var application = new GrantApplication
            {
                FarmerId = farmerId,
                GrantType = dto.GrantType,
                AmountRequested = dto.AmountRequested,
                Status = ApplicationStatus.Submitted,
                SubmittedAt = now
            };

            
            application.StatusHistory.Add(new ApplicationStatusHistory
            {
                FromStatus = null,
                ToStatus = ApplicationStatus.Submitted,
                ChangedById = farmer.UserId, 
                ChangedAt = now,
                Notes = string.Empty
            });

            _context.GrantApplications.Add(application);
            await _context.SaveChangesAsync();

            return await GetByIdAsync(application.Id)
                ?? throw new InvalidOperationException("Application was created but could not be reloaded.");
        }

        public async Task<GrantApplicationResponseDto?> GetByIdAsync(int applicationId)
        {
            var application = await _context.GrantApplications
                .Include(g => g.Farmer).ThenInclude(f => f.User)
                .Include(g => g.ReviewedBy)
                .FirstOrDefaultAsync(g => g.Id == applicationId);

            return application == null ? null : MapToDto(application);
        }

        public async Task<List<GrantApplicationResponseDto>> GetByFarmerAsync(int farmerId)
        {
            var applications = await _context.GrantApplications
                .Include(g => g.Farmer).ThenInclude(f => f.User)
                .Include(g => g.ReviewedBy)
                .Where(g => g.FarmerId == farmerId)
                .OrderByDescending(g => g.SubmittedAt)
                .ToListAsync();

            return applications.Select(MapToDto).ToList();
        }

        public async Task<List<GrantApplicationResponseDto>> GetByStatusAsync(ApplicationStatus status)
        {
            var applications = await _context.GrantApplications
                .Include(g => g.Farmer).ThenInclude(f => f.User)
                .Include(g => g.ReviewedBy)
                .Where(g => g.Status == status)
                .OrderBy(g => g.SubmittedAt) 
                .ToListAsync();

            return applications.Select(MapToDto).ToList();
        }

        public async Task<GrantApplicationResponseDto> UpdateStatusAsync(int applicationId, int reviewerId, UpdateApplicationStatusDto dto)
        {
            var application = await _context.GrantApplications
                .Include(g => g.Farmer).ThenInclude(f => f.User)
                .Include(g => g.ReviewedBy)
                .FirstOrDefaultAsync(g => g.Id == applicationId);

            if (application == null)
                throw new KeyNotFoundException("Grant application not found.");

            var reviewer = await _context.Users.FindAsync(reviewerId);
            if (reviewer == null ||
                (reviewer.Role != UserRole.DistrictCoordinator && reviewer.Role != UserRole.ProvincialAdmin))
                throw new UnauthorizedAccessException("Only a District Coordinator or Admin can review a grant application.");

            if (!IsValidTransition(application.Status, dto.Status))
                throw new InvalidOperationException(
                    $"Cannot move an application from {application.Status} to {dto.Status}.");

         
            var previousStatus = application.Status;
            var now = DateTime.UtcNow;

            application.Status = dto.Status;
            application.DecisionNotes = dto.DecisionNotes;
            application.ReviewedById = reviewerId;
            application.ReviewedAt = now;

            _context.ApplicationStatusHistories.Add(new ApplicationStatusHistory
            {
                ApplicationId = application.Id,
                FromStatus = previousStatus,
                ToStatus = dto.Status,
                ChangedById = reviewerId,
                ChangedAt = now,
                Notes = dto.DecisionNotes?.Trim() ?? string.Empty
            });

        
            await _context.SaveChangesAsync();

            return await GetByIdAsync(applicationId)
                ?? throw new InvalidOperationException("Application was updated but could not be reloaded.");
        }

        public async Task<List<ApplicationStatusHistoryDto>> GetHistoryAsync(int applicationId)
        {
            
            return await _context.ApplicationStatusHistories
                .Where(h => h.ApplicationId == applicationId)
                .OrderBy(h => h.ChangedAt)
                .ThenBy(h => h.Id) 
                .Select(h => new ApplicationStatusHistoryDto
                {
                    Id = h.Id,
                    FromStatus = h.FromStatus,
                    ToStatus = h.ToStatus,
                    ChangedByName = h.ChangedBy.FullName,
                    ChangedByRole = h.ChangedBy.Role,
                    ChangedAt = h.ChangedAt,
                    Notes = h.Notes
                })
                .ToListAsync();
        }

        private static bool IsValidTransition(ApplicationStatus current, ApplicationStatus next)
        {
            
            return (current, next) switch
            {
                (ApplicationStatus.Submitted, ApplicationStatus.UnderReview) => true,
                (ApplicationStatus.UnderReview, ApplicationStatus.SiteVisitScheduled) => true,
                (ApplicationStatus.UnderReview, ApplicationStatus.Rejected) => true,
                (ApplicationStatus.SiteVisitScheduled, ApplicationStatus.Approved) => true,
                (ApplicationStatus.SiteVisitScheduled, ApplicationStatus.Rejected) => true,
                (ApplicationStatus.Approved, ApplicationStatus.Disbursed) => true,
                _ => false
            };
        }

        private static GrantApplicationResponseDto MapToDto(GrantApplication application)
        {
            return new GrantApplicationResponseDto
            {
                Id = application.Id,
                FarmerId = application.FarmerId,
                FarmerName = application.Farmer?.User?.FullName ?? string.Empty,
                RegistrationNumber = application.Farmer?.RegistrationNumber ?? string.Empty,
                GrantType = application.GrantType,
                AmountRequested = application.AmountRequested,
                Status = application.Status,
                SubmittedAt = application.SubmittedAt,
                ReviewedByName = application.ReviewedBy?.FullName ?? string.Empty,
                ReviewedAt = application.ReviewedAt,
                DecisionNotes = application.DecisionNotes ?? string.Empty
            };
        }
    }
}