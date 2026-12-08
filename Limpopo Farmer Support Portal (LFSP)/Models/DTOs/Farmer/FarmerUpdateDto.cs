namespace Limpopo_Farmer_Support_Portal__LFSP_.Models.DTOs.Farmer
{
    public class FarmerUpdateDto
    {
        public string Address { get; set; }
        public double? Latitude { get; set; }
        public double? Longitude { get; set; }
        public decimal FarmSizeHectares { get; set; }
    }
}
