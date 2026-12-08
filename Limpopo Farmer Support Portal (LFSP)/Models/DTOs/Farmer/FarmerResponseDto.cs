using Limpopo_Farmer_Support_Portal__LFSP_.Models.Enum;

namespace Limpopo_Farmer_Support_Portal__LFSP_.Models.DTOs.Farmer
{
    public class FarmerResponseDto
    {
        public int Id { get; set; }
        public string RegistrationNumber { get; set; }
        public string FullName { get; set; }
        public string IdNumber { get; set; }
        public string DistrictName { get; set; }
        public string Ward { get; set; }
        public string Address { get; set; }
        public double? Latitude { get; set; }
        public double? Longitude { get; set; }
        public LandTenureType LandTenure { get; set; }
        public decimal FarmSizeHectares { get; set; }
        public FarmerStatus Status { get; set; }
        public List<FarmProduceDto> Produce { get; set; }
    }
}
