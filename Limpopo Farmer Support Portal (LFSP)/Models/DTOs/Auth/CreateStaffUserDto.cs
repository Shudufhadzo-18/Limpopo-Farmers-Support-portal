using Limpopo_Farmer_Support_Portal__LFSP_.Models.Enum;
using System.ComponentModel.DataAnnotations;

namespace Limpopo_Farmer_Support_Portal__LFSP_.Models.DTOs.Auth
{
    public class CreateStaffUserDto
    {
        [Required, EmailAddress]
        public string Email { get; set; }

        [Required, MinLength(8)]
        public string Password { get; set; }

        [Required]
        public string FullName { get; set; }

        [Required, Phone]
        public string Phone { get; set; }

        [Required]
        public UserRole Role { get; set; } // ExtensionOfficer, DistrictCoordinator, or ProvincialAdmin only — validate in controller
    }
}
