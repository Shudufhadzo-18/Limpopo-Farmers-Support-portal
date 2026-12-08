using System.ComponentModel.DataAnnotations;

namespace Limpopo_Farmer_Support_Portal__LFSP_.Models.DTOs.Auth
{
    public class LoginDto
    {
        [Required, EmailAddress]
        public string Email { get; set; }

        [Required]
        public string Password { get; set; }
    }
}
