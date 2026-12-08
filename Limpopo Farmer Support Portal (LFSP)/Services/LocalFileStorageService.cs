using Limpopo_Farmer_Support_Portal__LFSP_.Interfaces;

namespace Limpopo_Farmer_Support_Portal__LFSP_.Services
{
    public class LocalFileStorageService : IFileStorageService
    {
        private readonly string _root;

        public LocalFileStorageService(IConfiguration configuration, IWebHostEnvironment environment)
        {
            var configured = configuration["FileStorage:RootPath"];

            
            _root = Path.GetFullPath(string.IsNullOrWhiteSpace(configured)
                ? Path.Combine(environment.ContentRootPath, "AppData", "Uploads")
                : configured);

            Directory.CreateDirectory(_root);
        }

        public async Task<string> SaveAsync(Stream content, string extension)
        {
            
            var storedName = $"{Guid.NewGuid():N}{extension}";

           
            await using var file = new FileStream(ResolvePath(storedName), FileMode.CreateNew);
            await content.CopyToAsync(file);
            return storedName;
        }

        public Stream OpenRead(string storedName) =>
            new FileStream(ResolvePath(storedName), FileMode.Open, FileAccess.Read, FileShare.Read);

        public void Delete(string storedName)
        {
            var path = ResolvePath(storedName);
            if (File.Exists(path)) File.Delete(path);
        }

        
        private string ResolvePath(string storedName)
        {
            var full = Path.GetFullPath(Path.Combine(_root, storedName));
            if (!full.StartsWith(_root + Path.DirectorySeparatorChar, StringComparison.OrdinalIgnoreCase))
                throw new InvalidOperationException("Invalid file path.");
            return full;
        }
    }
}
