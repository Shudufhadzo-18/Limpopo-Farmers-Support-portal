using Limpopo_Farmer_Support_Portal__LFSP_.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Limpopo_Farmer_Support_Portal__LFSP_.Controllers
{
    [ApiController]
    [Route("api/districts")]
    public class DistrictController : ControllerBase
    {
        private readonly IDistrictService _districtService;

        public DistrictController(IDistrictService districtService)
        {
            _districtService = districtService;
        }

        // GET api/districts — public: needed to populate the dropdown on the
        // farmer self-registration form, before the user has an account at all
        [HttpGet]
        [AllowAnonymous]
        public async Task<IActionResult> GetAll()
        {
            var districts = await _districtService.GetAllAsync();
            return Ok(districts);
        }

        // GET api/districts/farmer-counts — feeds the admin reporting dashboard
        [HttpGet("farmer-counts")]
        [Authorize(Roles = "DistrictCoordinator,ProvincialAdmin")]
        public async Task<IActionResult> GetFarmerCounts()
        {
            var counts = await _districtService.GetFarmerCountsByDistrictAsync();
            return Ok(counts);
        }
    }

}