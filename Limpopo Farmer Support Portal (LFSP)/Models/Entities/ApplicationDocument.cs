namespace Limpopo_Farmer_Support_Portal__LFSP_.Models.Entities
{
    public class ApplicationDocument
    {
        public int Id { get; set; }

        public int ApplicationId { get; set; }
        public GrantApplication GrantApplication { get; set; }

        public string FilePath { get; set; }
        public string DocType { get; set; }
        public DateTime UploadedAt { get; set; } = DateTime.UtcNow;
    }
}
