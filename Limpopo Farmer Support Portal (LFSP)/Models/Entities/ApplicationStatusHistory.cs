using Limpopo_Farmer_Support_Portal__LFSP_.Models.Enum;

namespace Limpopo_Farmer_Support_Portal__LFSP_.Models.Entities
{
    public class ApplicationStatusHistory
    {
        public int Id { get; set; }

        public int ApplicationId { get; set; }
        public GrantApplication GrantApplication { get; set; } = null!;

       
        public ApplicationStatus? FromStatus { get; set; }
        public ApplicationStatus ToStatus { get; set; }

        public int ChangedById { get; set; }
        public User ChangedBy { get; set; } = null!;

        public DateTime ChangedAt { get; set; }
        public string Notes { get; set; } = string.Empty;
    }
}
