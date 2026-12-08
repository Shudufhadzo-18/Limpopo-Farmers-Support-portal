using Limpopo_Farmer_Support_Portal__LFSP_.Models.Enum;
using System.ComponentModel.DataAnnotations;

namespace Limpopo_Farmer_Support_Portal__LFSP_.Models.DTOs.Document
{
    public class UploadDocumentDto
    {
        [Required]
        public FarmerDocumentType DocType { get; set; }

       
        [Required]
        public IFormFile File { get; set; } = null!;
    }
}
