using Limpopo_Farmer_Support_Portal__LFSP_.Interfaces;
using Limpopo_Farmer_Support_Portal__LFSP_.Models.DTOs.Farmer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace Limpopo_Farmer_Support_Portal__LFSP_.Controllers
{
    [ApiController]
    [Route("api/farmers")]
    [Authorize]
    public class FarmerController : ControllerBase
    {
        private readonly IFarmerService _farmerService;

        public FarmerController(IFarmerService farmerService)
        {
            _farmerService = farmerService;
        }

       
        [HttpGet("me")]
        [Authorize(Roles = "Farmer")]
        public async Task<IActionResult> GetMyProfile()
        {
            var userId = GetUserId();
            var farmer = await _farmerService.GetByUserIdAsync(userId);

            if (farmer == null)
                return NotFound(new { message = "Farmer profile not found." });

            return Ok(farmer);
        }

        
        [HttpPut("me")]
        [Authorize(Roles = "Farmer")]
        public async Task<IActionResult> UpdateMyProfile([FromBody] FarmerUpdateDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var userId = GetUserId();
            var farmer = await _farmerService.GetByUserIdAsync(userId);

            if (farmer == null)
                return NotFound(new { message = "Farmer profile not found." });

            try
            {
                var updated = await _farmerService.UpdateAsync(farmer.Id, dto);
                return Ok(updated);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }

        // GET api/farmers/{id} — officer/coordinator/admin looking up a specific farmer
        [HttpGet("{id}")]
        [Authorize(Roles = "ExtensionOfficer,DistrictCoordinator,ProvincialAdmin")]
        public async Task<IActionResult> GetById(int id)
        {
            var farmer = await _farmerService.GetByIdAsync(id);
            return farmer == null ? NotFound() : Ok(farmer);
        }

        // GET api/farmers/district/{districtId}
        [HttpGet("district/{districtId}")]
        [Authorize(Roles = "ExtensionOfficer,DistrictCoordinator,ProvincialAdmin")]
        public async Task<IActionResult> GetByDistrict(int districtId)
        {
            var farmers = await _farmerService.GetByDistrictAsync(districtId);
            return Ok(farmers);
        }

       
        [HttpGet]
        [Authorize(Roles = "DistrictCoordinator,ProvincialAdmin")]
        public async Task<IActionResult> GetAll()
        {
            var farmers = await _farmerService.GetAllAsync();
            return Ok(farmers);
        }

        
        [HttpPatch("{id}/verify")]
        [Authorize(Roles = "ExtensionOfficer,ProvincialAdmin")]
        public async Task<IActionResult> VerifyFarmer(int id)
        {
            var verifierId = GetUserId();

            try
            {
                var updated = await _farmerService.VerifyFarmerAsync(id, verifierId);
                return Ok(updated);
            }
           
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (UnauthorizedAccessException ex)
            {
                return StatusCode(StatusCodes.Status403Forbidden, new { message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                
                return Conflict(new { message = ex.Message });
            }
        }

        
        [HttpPost("{id}/produce")]
        [Authorize(Roles = "Farmer,ExtensionOfficer")]
        public async Task<IActionResult> AddProduce(int id, [FromBody] FarmProduceDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            
            if (User.IsInRole("Farmer"))
            {
                var callerFarmer = await _farmerService.GetByUserIdAsync(GetUserId());
                if (callerFarmer == null || callerFarmer.Id != id)
                    return Forbid();
            }

            try
            {
                var produce = await _farmerService.AddProduceAsync(id, dto);
                return Ok(produce);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }

        private int GetUserId()
        {
            var idClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return int.Parse(idClaim!);
        }
    }
}