using Limpopo_Farmer_Support_Portal__LFSP_.Models.Enum;

namespace Limpopo_Farmer_Support_Portal__LFSP_.Models.DTOs.Document
{
    public class FarmerDocumentDto
    {
        public int Id { get; set; }
        public int FarmerId { get; set; }
        public FarmerDocumentType DocType { get; set; }
        public string OriginalFileName { get; set; } = string.Empty;
        public string ContentType { get; set; } = string.Empty;
        public long SizeBytes { get; set; }
        public DateTime UploadedAt { get; set; }
    }
}
