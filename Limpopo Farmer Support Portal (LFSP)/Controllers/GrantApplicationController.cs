using Limpopo_Farmer_Support_Portal__LFSP_.Interfaces;
using Limpopo_Farmer_Support_Portal__LFSP_.Models.DTOs.GrantApplication;
using Limpopo_Farmer_Support_Portal__LFSP_.Models.Enum;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace Limpopo_Farmer_Support_Portal__LFSP_.Controllers
{
    [ApiController]
    [Route("api/grant-applications")]
    [Authorize]
    public class GrantApplicationController : ControllerBase
    {
        private readonly IGrantApplicationService _applicationService;
        private readonly IFarmerService _farmerService;

        public GrantApplicationController(
            IGrantApplicationService applicationService,
            IFarmerService farmerService)
        {
            _applicationService = applicationService;
            _farmerService = farmerService;
        }

        // POST api/grant-applications — a verified farmer submits an application
        [HttpPost]
        [Authorize(Roles = "Farmer")]
        public async Task<IActionResult> Submit([FromBody] CreateGrantApplicationDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var callerFarmer = await _farmerService.GetByUserIdAsync(GetUserId());
            if (callerFarmer == null)
                return NotFound(new { message = "Farmer profile not found." });

            try
            {
                
                var application = await _applicationService.SubmitAsync(callerFarmer.Id, dto);
                return CreatedAtAction(nameof(GetById), new { id = application.Id }, application);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
             
                return Conflict(new { message = ex.Message });
            }
        }

        // GET api/grant-applications/{id}
        [HttpGet("{id}")]
        [Authorize(Roles = "Farmer,DistrictCoordinator,ProvincialAdmin")]
        public async Task<IActionResult> GetById(int id)
        {
            var application = await _applicationService.GetByIdAsync(id);
            if (application == null)
                return NotFound();

            if (User.IsInRole("Farmer"))
            {
                var callerFarmer = await _farmerService.GetByUserIdAsync(GetUserId());
                if (callerFarmer == null || callerFarmer.Id != application.FarmerId)
                    return Forbid();
            }

            return Ok(application);
        }

        // GET api/grant-applications/my-applications — a farmer's own applications
        [HttpGet("my-applications")]
        [Authorize(Roles = "Farmer")]
        public async Task<IActionResult> GetMyApplications()
        {
            var callerFarmer = await _farmerService.GetByUserIdAsync(GetUserId());
            if (callerFarmer == null)
                return NotFound(new { message = "Farmer profile not found." });

            var applications = await _applicationService.GetByFarmerAsync(callerFarmer.Id);
            return Ok(applications);
        }

        // GET api/grant-applications/status/{status} — a coordinator's review queue
        [HttpGet("status/{status}")]
        [Authorize(Roles = "DistrictCoordinator,ProvincialAdmin")]
        public async Task<IActionResult> GetByStatus(ApplicationStatus status)
        {
            var applications = await _applicationService.GetByStatusAsync(status);
            return Ok(applications);
        }

        // PATCH api/grant-applications/{id}/status — coordinator/admin decision
        [HttpPatch("{id}/status")]
        [Authorize(Roles = "DistrictCoordinator,ProvincialAdmin")]
        public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdateApplicationStatusDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var reviewerId = GetUserId();

            try
            {
                var application = await _applicationService.UpdateStatusAsync(id, reviewerId, dto);
                return Ok(application);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (UnauthorizedAccessException ex)
            {
                return Forbid(ex.Message);
            }
            catch (InvalidOperationException ex)
            {
           
                return BadRequest(new { message = ex.Message });
            }
        }
        // GET api/grant-applications/{id}/history
        [HttpGet("{id:int}/history")]
        [Authorize(Roles = "Farmer,DistrictCoordinator,ProvincialAdmin")]
        public async Task<IActionResult> GetHistory(int id)
        {
            var application = await _applicationService.GetByIdAsync(id);
            if (application == null)
                return NotFound();

         
            if (User.IsInRole("Farmer"))
            {
                var callerFarmer = await _farmerService.GetByUserIdAsync(GetUserId());
                if (callerFarmer == null || callerFarmer.Id != application.FarmerId)
                    return Forbid();
            }

            return Ok(await _applicationService.GetHistoryAsync(id));
        }

        private int GetUserId()
        {
            var idClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return int.Parse(idClaim!);
        }
    }
}