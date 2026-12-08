using Limpopo_Farmer_Support_Portal__LFSP_.Models.Enum;
using System.ComponentModel.DataAnnotations;

namespace Limpopo_Farmer_Support_Portal__LFSP_.Models.DTOs.GrantApplication
{
    public class CreateGrantApplicationDto
    {
        [Required]
        public GrantType GrantType { get; set; }

        [Required, Range(0, 1000000)]
        public decimal AmountRequested { get; set; }
    }
}
