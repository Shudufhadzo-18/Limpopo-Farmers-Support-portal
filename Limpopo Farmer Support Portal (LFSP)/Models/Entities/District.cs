namespace Limpopo_Farmer_Support_Portal__LFSP_.Models.Entities
{
    public class District
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public ICollection<Farmer> Farmers { get; set; }
    }
}
