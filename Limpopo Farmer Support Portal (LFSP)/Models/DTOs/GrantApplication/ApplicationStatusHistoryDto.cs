using Limpopo_Farmer_Support_Portal__LFSP_.Models.Enum;

namespace Limpopo_Farmer_Support_Portal__LFSP_.Models.DTOs.GrantApplication
{
    public class ApplicationStatusHistoryDto
    {
        public int Id { get; set; }
        public ApplicationStatus? FromStatus { get; set; }
        public ApplicationStatus ToStatus { get; set; }
        public string ChangedByName { get; set; } = string.Empty;
        public UserRole ChangedByRole { get; set; }
        public DateTime ChangedAt { get; set; }
        public string Notes { get; set; } = string.Empty;
    }
}
