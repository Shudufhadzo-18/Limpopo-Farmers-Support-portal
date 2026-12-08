using Limpopo_Farmer_Support_Portal__LFSP_.Models.Enum;

namespace Limpopo_Farmer_Support_Portal__LFSP_.Models.Entities
{
    public class Farmer
    {

        public int Id { get; set; }
        public int UserId { get; set; }
        public User User { get; set; }

        public string IdNumber { get; set; }
        public DateTime DateOfBirth { get; set; }
        public int DistrictId { get; set; }
        public District District { get; set; }
        public string Ward { get; set; }
        public string Address { get; set; }
        public double? Latitude { get; set; }
        public double? Longitude { get; set; }
        public LandTenureType LandTenure { get; set; }
        public decimal FarmSizeHectares { get; set; }
        public string RegistrationNumber { get; set; } // auto-generated, e.g. LIM-2026-00123
        public FarmerStatus Status { get; set; }
        public DateTime CreatedAt { get; set; }

        public ICollection<FarmProduce> Produce { get; set; }
        public ICollection<Visit> Visits { get; set; }
        public ICollection<GrantApplication> Applications { get; set; }
        public ICollection<FarmerDocument> Documents { get; set; }
    }
}
