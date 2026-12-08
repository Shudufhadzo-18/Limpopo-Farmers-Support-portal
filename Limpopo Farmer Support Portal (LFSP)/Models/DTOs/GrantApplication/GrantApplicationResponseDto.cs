using Limpopo_Farmer_Support_Portal__LFSP_.Models.Enum;

namespace Limpopo_Farmer_Support_Portal__LFSP_.Models.DTOs.GrantApplication
{
    public class GrantApplicationResponseDto
    {
        public int Id { get; set; }
        public int FarmerId { get; set; }
        public string FarmerName { get; set; }
        public string RegistrationNumber { get; set; }
        public GrantType GrantType { get; set; }
        public decimal AmountRequested { get; set; }
        public ApplicationStatus Status { get; set; }
        public DateTime SubmittedAt { get; set; }
        public string ReviewedByName { get; set; }
        public DateTime? ReviewedAt { get; set; }
        public string DecisionNotes { get; set; }
    }
}
