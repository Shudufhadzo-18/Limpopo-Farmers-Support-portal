using Limpopo_Farmer_Support_Portal__LFSP_.Models.Enum;

namespace Limpopo_Farmer_Support_Portal__LFSP_.Models.Entities
{
    public class FarmerDocument
    {
        public int Id { get; set; }

        public int FarmerId { get; set; }
        public Farmer Farmer { get; set; } = null!;
        public string FilePath { get; set; } = string.Empty;

        public FarmerDocumentType DocType { get; set; }

        public string OriginalFileName { get; set; } = string.Empty;
        public string ContentType { get; set; } = string.Empty;
        public long SizeBytes { get; set; }
        public DateTime UploadedAt { get; set; } = DateTime.UtcNow;
    }
}
