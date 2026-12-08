namespace Limpopo_Farmer_Support_Portal__LFSP_.Interfaces
{
    
    public interface IFileStorageService
    {
        Task<string> SaveAsync(Stream content, string extension); 
        Stream OpenRead(string storedName);
        void Delete(string storedName);
    }
}
