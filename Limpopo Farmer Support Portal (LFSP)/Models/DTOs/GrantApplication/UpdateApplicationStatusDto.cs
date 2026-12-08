using Limpopo_Farmer_Support_Portal__LFSP_.Models.Enum;
using System.ComponentModel.DataAnnotations;

namespace Limpopo_Farmer_Support_Portal__LFSP_.Models.DTOs.GrantApplication
{
    public class UpdateApplicationStatusDto
    {
        [Required]
        public ApplicationStatus Status { get; set; }

        [StringLength(1000)]
        public string? DecisionNotes { get; set; }
    }
}
