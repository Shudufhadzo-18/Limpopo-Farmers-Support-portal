using System.ComponentModel.DataAnnotations;

namespace Limpopo_Farmer_Support_Portal__LFSP_.Models.DTOs.Visit
{
    public class CreateVisitDto
    {
        [Required]
        public int FarmerId { get; set; }

        [Required]
        public DateTime VisitDate { get; set; }

        public string Notes { get; set; }
    }
}
