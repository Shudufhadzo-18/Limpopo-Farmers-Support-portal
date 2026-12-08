using Limpopo_Farmer_Support_Portal__LFSP_.Models.Enum;

namespace Limpopo_Farmer_Support_Portal__LFSP_.Models.Entities
{
    public class Visit
    {
        public int Id { get; set; }
        public int FarmerId { get; set; }
        public Farmer Farmer { get; set; }
        public int OfficerId { get; set; } // FK to User where Role == ExtensionOfficer
        public User Officer { get; set; }
        public DateTime VisitDate { get; set; }
        public string Notes { get; set; }
        public VisitStatus Status { get; set; }
        public DateTime CreatedAt { get; set; }

        public ICollection<VisitPhoto> Photos { get; set; }
    }
}
