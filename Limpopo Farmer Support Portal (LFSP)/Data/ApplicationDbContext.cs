using Limpopo_Farmer_Support_Portal__LFSP_.Models.Entities;
using Microsoft.EntityFrameworkCore;
using System.Reflection.Emit;

namespace Limpopo_Farmer_Support_Portal__LFSP_.Data
{
    public class ApplicationDbContext:DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options):base(options)
        {}

        public DbSet<User> Users { get; set; }
        public DbSet<Farmer> Farmers { get; set; }
        public DbSet<District> Districts { get; set; }
        public DbSet<FarmProduce> FarmProduce { get; set; }
        public DbSet<Visit> Visits { get; set; }
        public DbSet<VisitPhoto> VisitPhotos { get; set; }
        public DbSet<GrantApplication> GrantApplications { get; set; }
        public DbSet<ApplicationDocument> ApplicationDocuments { get; set; }
        public DbSet<FarmerDocument> FarmerDocuments { get; set; }
        public DbSet<ApplicationStatusHistory> ApplicationStatusHistories { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            ConfigureUser(modelBuilder);
            ConfigureFarmer(modelBuilder);
            ConfigureDistrict(modelBuilder);
            ConfigureFarmProduce(modelBuilder);
            ConfigureVisit(modelBuilder);
            ConfigureGrantApplication(modelBuilder);
            ConfigureDocuments(modelBuilder);
            ConfigureStatusHistory(modelBuilder);

            SeedDistricts(modelBuilder);
        }

        private void ConfigureUser(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<User>(entity =>
            {
                entity.HasIndex(u => u.Email).IsUnique();

                entity.Property(u => u.Role)
                      .HasConversion<string>()
                      .HasMaxLength(30);

                entity.Property(u => u.Email).IsRequired().HasMaxLength(255);
                entity.Property(u => u.PasswordHash).IsRequired();
                entity.Property(u => u.FullName).IsRequired().HasMaxLength(150);

                entity.HasOne(u => u.Farmer)
                      .WithOne(f => f.User)
                      .HasForeignKey<Farmer>(f => f.UserId)
                      .OnDelete(DeleteBehavior.Cascade); 
            });
        }

        private void ConfigureFarmer(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<Farmer>(entity =>
            {
                entity.HasIndex(f => f.IdNumber).IsUnique();
                entity.HasIndex(f => f.RegistrationNumber).IsUnique();

                entity.Property(f => f.IdNumber).IsRequired().HasMaxLength(13);
                entity.Property(f => f.RegistrationNumber).IsRequired().HasMaxLength(20);
                entity.Property(f => f.FarmSizeHectares).HasColumnType("decimal(10,2)");

                entity.Property(f => f.LandTenure).HasConversion<string>().HasMaxLength(30);
                entity.Property(f => f.Status).HasConversion<string>().HasMaxLength(30);

                entity.HasOne(f => f.District)
                      .WithMany(d => d.Farmers)
                      .HasForeignKey(f => f.DistrictId)
                      .OnDelete(DeleteBehavior.Restrict); 
            });
        }

        private void ConfigureDistrict(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<District>(entity =>
            {
                entity.HasIndex(d => d.Name).IsUnique();
                entity.Property(d => d.Name).IsRequired().HasMaxLength(100);
            });
        }

        private void SeedDistricts(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<District>().HasData(
                new District { Id = 1, Name = "Capricorn" },
                new District { Id = 2, Name = "Vhembe" },
                new District { Id = 3, Name = "Mopani" },
                new District { Id = 4, Name = "Waterberg" },
                new District { Id = 5, Name = "Sekhukhune" }
            );
        }

        private void ConfigureFarmProduce(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<FarmProduce>(entity =>
            {
                entity.Property(p => p.Type).HasConversion<string>().HasMaxLength(20);
                entity.Property(p => p.Name).IsRequired().HasMaxLength(100);

                entity.HasOne(p => p.Farmer)
                      .WithMany(f => f.Produce)
                      .HasForeignKey(p => p.FarmerId)
                      .OnDelete(DeleteBehavior.Cascade); 
            });
        }

        private void ConfigureVisit(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<Visit>(entity =>
            {
                entity.Property(v => v.Status).HasConversion<string>().HasMaxLength(20);

                entity.HasOne(v => v.Farmer)
                      .WithMany(f => f.Visits)
                      .HasForeignKey(v => v.FarmerId)
                      .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(v => v.Officer)
                      .WithMany()
                      .HasForeignKey(v => v.OfficerId)
                      .OnDelete(DeleteBehavior.Restrict); 
            });

            modelBuilder.Entity<VisitPhoto>(entity =>
            {
                entity.Property(p => p.FilePath).IsRequired();

                entity.HasOne(p => p.Visit)
                      .WithMany(v => v.Photos)
                      .HasForeignKey(p => p.VisitId)
                      .OnDelete(DeleteBehavior.Cascade);
            });
        }

        private void ConfigureGrantApplication(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<GrantApplication>(entity =>
            {
                entity.Property(g => g.GrantType).HasConversion<string>().HasMaxLength(30);
                entity.Property(g => g.Status).HasConversion<string>().HasMaxLength(30);
                entity.Property(g => g.AmountRequested).HasColumnType("decimal(12,2)");

                entity.HasOne(g => g.Farmer)
                      .WithMany(f => f.Applications)
                      .HasForeignKey(g => g.FarmerId)
                      .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(g => g.ReviewedBy)
                      .WithMany()
                      .HasForeignKey(g => g.ReviewedById)
                      .OnDelete(DeleteBehavior.ClientSetNull); 
            });
        }

        private void ConfigureDocuments(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<FarmerDocument>(entity =>
            {
                entity.Property(d => d.FilePath).IsRequired().HasMaxLength(100);
                entity.Property(d => d.DocType).HasConversion<string>().HasMaxLength(30);
                entity.Property(d => d.OriginalFileName).IsRequired().HasMaxLength(255);
                entity.Property(d => d.ContentType).IsRequired().HasMaxLength(100);

                entity.HasOne(d => d.Farmer)
                      .WithMany(f => f.Documents)
                      .HasForeignKey(d => d.FarmerId)
                      .OnDelete(DeleteBehavior.Cascade);
            });

            modelBuilder.Entity<ApplicationDocument>(entity =>
            {
                entity.Property(d => d.FilePath).IsRequired();
                entity.HasOne(d => d.GrantApplication)
                      .WithMany(g => g.Documents)
                      .HasForeignKey(d => d.ApplicationId)
                      .OnDelete(DeleteBehavior.Cascade);
            });

 
    }
        private void ConfigureStatusHistory(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<ApplicationStatusHistory>(entity =>
            {
                entity.Property(h => h.FromStatus).HasConversion<string>().HasMaxLength(30);
                entity.Property(h => h.ToStatus).HasConversion<string>().HasMaxLength(30);
                entity.Property(h => h.Notes).HasMaxLength(1000);

         
                entity.HasOne(h => h.GrantApplication)
                      .WithMany(g => g.StatusHistory)
                      .HasForeignKey(h => h.ApplicationId)
                      .OnDelete(DeleteBehavior.Cascade);

               
                entity.HasOne(h => h.ChangedBy)
                      .WithMany()
                      .HasForeignKey(h => h.ChangedById)
                      .OnDelete(DeleteBehavior.Restrict);

         
                entity.HasIndex(h => new { h.ApplicationId, h.ChangedAt });
            });
        }
    }
}
