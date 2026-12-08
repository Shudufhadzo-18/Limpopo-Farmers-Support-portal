using Limpopo_Farmer_Support_Portal__LFSP_.Interfaces;
using Limpopo_Farmer_Support_Portal__LFSP_.Models.DTOs.Visit;
using Limpopo_Farmer_Support_Portal__LFSP_.Models.Enum;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace Limpopo_Farmer_Support_Portal__LFSP_.Controllers
{
    [ApiController]
    [Route("api/visits")]
    [Authorize]
    public class VisitController : ControllerBase
    {
        private readonly IVisitService _visitService;
        private readonly IFarmerService _farmerService;

        public VisitController(IVisitService visitService, IFarmerService farmerService)
        {
            _visitService = visitService;
            _farmerService = farmerService;
        }

        // POST api/visits — an officer logs a visit
        [HttpPost]
        [Authorize(Roles = "ExtensionOfficer")]
        public async Task<IActionResult> Create([FromBody] CreateVisitDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var officerId = GetUserId();

            try
            {
                var visit = await _visitService.CreateAsync(officerId, dto);
                return CreatedAtAction(nameof(GetById), new { id = visit.Id }, visit);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (UnauthorizedAccessException ex)
            {
                return Forbid(ex.Message);
            }
        }

       
        // GET api/visits/{id}
        [HttpGet("{id}")]
        [Authorize(Roles = "Farmer,ExtensionOfficer,DistrictCoordinator,ProvincialAdmin")]
        public async Task<IActionResult> GetById(int id)
        {
            var visit = await _visitService.GetByIdAsync(id);
            if (visit == null)
                return NotFound();

            if (User.IsInRole("Farmer"))
            {
                var callerFarmer = await _farmerService.GetByUserIdAsync(GetUserId());
                if (callerFarmer == null || callerFarmer.Id != visit.FarmerId)
                    return Forbid();
            }

            return Ok(visit);
        }

        // GET api/visits/farmer/{farmerId} — visit history for one farmer
        [HttpGet("farmer/{farmerId}")]
        [Authorize(Roles = "Farmer,ExtensionOfficer,DistrictCoordinator,ProvincialAdmin")]
        public async Task<IActionResult> GetByFarmer(int farmerId)
        {
            // a farmer can only see their own visit history
            if (User.IsInRole("Farmer"))
            {
                var callerFarmer = await _farmerService.GetByUserIdAsync(GetUserId());
                if (callerFarmer == null || callerFarmer.Id != farmerId)
                    return Forbid();
            }

            var visits = await _visitService.GetByFarmerAsync(farmerId);
            return Ok(visits);
        }

        // GET api/visits/my-visits — an officer's own logged visits
        [HttpGet("my-visits")]
        [Authorize(Roles = "ExtensionOfficer")]
        public async Task<IActionResult> GetMyVisits()
        {
            var officerId = GetUserId();
            var visits = await _visitService.GetByOfficerAsync(officerId);
            return Ok(visits);
        }

        // PATCH api/visits/{id}/status
        [HttpPatch("{id}/status")]
        [Authorize(Roles = "ExtensionOfficer,DistrictCoordinator,ProvincialAdmin")]
        public async Task<IActionResult> MarkStatus(int id, [FromBody] VisitStatus status)
        {
            try
            {
                var visit = await _visitService.MarkStatusAsync(id, status);
                return Ok(visit);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }

        // POST api/visits/{id}/photos — file path only; actual upload handled separately
        [HttpPost("{id}/photos")]
        [Authorize(Roles = "ExtensionOfficer")]
        public async Task<IActionResult> AddPhoto(int id, [FromBody] string filePath)
        {
            try
            {
                await _visitService.AddPhotoAsync(id, filePath);
                return NoContent();
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }

        private async Task<bool> IsUnauthorizedFarmerAccess(string farmerNameOnVisit, int visitId)
        {
            if (!User.IsInRole("Farmer"))
                return false;

            var callerFarmer = await _farmerService.GetByUserIdAsync(GetUserId());
            if (callerFarmer == null)
                return true;

            var visits = await _visitService.GetByFarmerAsync(callerFarmer.Id);
            return !visits.Any(v => v.Id == visitId);
        }

        private int GetUserId()
        {
            var idClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return int.Parse(idClaim!);
        }
    }
}