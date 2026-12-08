using Azure;
using Limpopo_Farmer_Support_Portal__LFSP_.Interfaces;
using Limpopo_Farmer_Support_Portal__LFSP_.Models.DTOs.Document;
using Limpopo_Farmer_Support_Portal__LFSP_.Models.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace Limpopo_Farmer_Support_Portal__LFSP_.Controllers
{
    [ApiController]
    [Route("api")]
    [Authorize]
    public class FarmerDocumentController : ControllerBase
    {
        private readonly IFarmerDocumentService _documentService;
        private readonly IFarmerService _farmerService;

        public FarmerDocumentController(IFarmerDocumentService documentService, IFarmerService farmerService)
        {
            _documentService = documentService;
            _farmerService = farmerService;
        }


        //[HttpPost("farmers/me/documents")]
        //[Authorize(Roles = "Farmer")]

        //[RequestSizeLimit(6 * 1024 * 1024)]
        //public async Task<IActionResult> Upload([FromForm] UploadDocumentDto dto)
        //{

        //    var me = await _farmerService.GetByUserIdAsync(GetUserId());
        //    if (me == null) return NotFound(new { message = "Farmer profile not found." });

        //    try
        //    {
        //        var document = await _documentService.UploadAsync(me.Id, dto.DocType, dto.File);
        //        return Ok(document);
        //    }
        //    catch (ArgumentException ex)
        //    {
        //        return BadRequest(new { message = ex.Message });
        //    }
        //    catch (InvalidOperationException ex)
        //    {
        //        return Conflict(new { message = ex.Message });
        //    }
        //}
        [HttpPost("farmers/me/documents")]
        [Authorize(Roles = "Farmer")]
        [Consumes("multipart/form-data")]
        [RequestSizeLimit(6 * 1024 * 1024)]
        public async Task<IActionResult> Upload(
    [FromForm] UploadDocumentDto dto)
        {
            if (dto.File == null || dto.File.Length == 0)
            {
                return BadRequest(new
                {
                    message = "Please select a file to upload."
                });
            }

            var me = await _farmerService.GetByUserIdAsync(GetUserId());

            if (me == null)
                return NotFound(new { message = "Farmer profile not found." });

            try
            {
                var document = await _documentService.UploadAsync(
                    me.Id, dto.DocType, dto.File);

                return Ok(document);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new { message = ex.Message });
            }
        }


        [HttpGet("farmers/me/documents")]
        [Authorize(Roles = "Farmer")]
        public async Task<IActionResult> GetMine()
        {
            var me = await _farmerService.GetByUserIdAsync(GetUserId());
            if (me == null) return NotFound(new { message = "Farmer profile not found." });
            return Ok(await _documentService.GetByFarmerAsync(me.Id));
        }

    
        [HttpGet("farmers/{farmerId:int}/documents")]
        [Authorize(Roles = "ExtensionOfficer,DistrictCoordinator,ProvincialAdmin")]
        public async Task<IActionResult> GetByFarmer(int farmerId)
        {
            return Ok(await _documentService.GetByFarmerAsync(farmerId));
        }

        
        [HttpGet("documents/{id:int}/file")]
        public async Task<IActionResult> Download(int id)
        {
            var document = await _documentService.GetByIdAsync(id);
            if (document == null) return NotFound();

            if (!await CanAccessFarmerAsync(document.FarmerId)) return Forbid();

            try
            {
                var stream = await _documentService.OpenReadAsync(id);
          
                Response.Headers["X-Content-Type-Options"] = "nosniff";
                
                return File(stream, document.ContentType, document.OriginalFileName);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }

        
        [HttpDelete("documents/{id:int}")]
        [Authorize(Roles = "Farmer")]
        public async Task<IActionResult> Delete(int id)
        {
            var document = await _documentService.GetByIdAsync(id);
            if (document == null) return NotFound();

            
            var me = await _farmerService.GetByUserIdAsync(GetUserId());
            if (me == null || me.Id != document.FarmerId) return Forbid();

            try
            {
                await _documentService.DeleteAsync(id);
                return NoContent();
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new { message = ex.Message });
            }
        }

       
        private async Task<bool> CanAccessFarmerAsync(int farmerId)
        {
            if (!User.IsInRole("Farmer")) return true;
            var me = await _farmerService.GetByUserIdAsync(GetUserId());
            return me != null && me.Id == farmerId;
        }

        private int GetUserId() =>
            int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
    }
}
