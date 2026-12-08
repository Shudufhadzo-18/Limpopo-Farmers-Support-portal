namespace Limpopo_Farmer_Support_Portal__LFSP_.Models.Entities
{
    public class VisitPhoto
    {
        public int Id { get; set; }

        public int VisitId { get; set; }
        public Visit Visit { get; set; }

        public string FilePath { get; set; }
        public DateTime UploadedAt { get; set; } = DateTime.UtcNow;
    }
}
