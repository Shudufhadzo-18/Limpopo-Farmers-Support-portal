using Limpopo_Farmer_Support_Portal__LFSP_.Models.Enum;

namespace Limpopo_Farmer_Support_Portal__LFSP_.Models.DTOs.Farmer
{
    public class FarmProduceDto
    {
        public int Id { get; set; }
        public ProduceType Type { get; set; }
        public string Name { get; set; }
        public string QuantityOrArea { get; set; }
    }
}
