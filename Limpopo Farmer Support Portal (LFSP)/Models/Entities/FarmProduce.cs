using Limpopo_Farmer_Support_Portal__LFSP_.Models.Enum;

namespace Limpopo_Farmer_Support_Portal__LFSP_.Models.Entities
{
    public class FarmProduce
    {
        public int Id { get; set; }
        public int FarmerId { get; set; }
        public Farmer Farmer { get; set; }
        public ProduceType Type { get; set; } // Crop or Livestock
        public string Name { get; set; }
        public string QuantityOrArea { get; set; } // e.g. "2.5 ha" or "40 head"
    }
}
