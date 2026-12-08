using Limpopo_Farmer_Support_Portal__LFSP_.Models.Enum;

namespace Limpopo_Farmer_Support_Portal__LFSP_.Models.Entities
{
    public class User
    {
        public int Id { get; set; }
        public string Email { get; set; }
        public string PasswordHash { get; set; } // BCrypt, same as Asset Tracker
        public string FullName { get; set; }
        public string Phone { get; set; }
        public UserRole Role { get; set; }
        public DateTime CreatedAt { get; set; }

        public Farmer? Farmer { get; set; } // nullable nav — only Farmers have this
    }
}
