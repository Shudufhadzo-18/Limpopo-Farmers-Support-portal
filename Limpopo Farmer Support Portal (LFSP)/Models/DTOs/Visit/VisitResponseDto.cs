using Limpopo_Farmer_Support_Portal__LFSP_.Models.Enum;

namespace Limpopo_Farmer_Support_Portal__LFSP_.Models.DTOs.Visit
{
    public class VisitResponseDto
    {
        public int Id { get; set; }
        public int FarmerId { get; set; }
        public string FarmerName { get; set; }
        public string OfficerName { get; set; }
        public DateTime VisitDate { get; set; }
        public string Notes { get; set; }
        public VisitStatus Status { get; set; }
        public List<string> PhotoUrls { get; set; }
    }
}
