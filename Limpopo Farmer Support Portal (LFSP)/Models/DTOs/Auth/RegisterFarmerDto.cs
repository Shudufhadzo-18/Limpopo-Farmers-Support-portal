using Limpopo_Farmer_Support_Portal__LFSP_.Models.Enum;
using System.ComponentModel.DataAnnotations;

namespace Limpopo_Farmer_Support_Portal__LFSP_.Models.DTOs.Auth
{
    public class RegisterFarmerDto
    {
        [Required, EmailAddress]
        public string Email { get; set; }

        [Required, MinLength(8)]
        public string Password { get; set; }

        [Required]
        public string FullName { get; set; }

        [Required, Phone]
        public string Phone { get; set; }

        [Required, StringLength(13, MinimumLength = 13)]
        public string IdNumber { get; set; }

        [Required]
        public DateTime DateOfBirth { get; set; }

        [Required]
        public int DistrictId { get; set; }

        [Required]
        public string Ward { get; set; }

        [Required]
        public string Address { get; set; }

        public double? Latitude { get; set; }
        public double? Longitude { get; set; }

        [Required]
        public LandTenureType LandTenure { get; set; }

        [Required]
        public decimal FarmSizeHectares { get; set; }
    }
}
