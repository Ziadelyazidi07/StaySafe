using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Surveillance_Platform.Models;

namespace Surveillance_Platform.Configurations;


public class AdminConfiguration : IEntityTypeConfiguration<Admin>
{
    public void Configure(EntityTypeBuilder<Admin> builder)
    {
        builder.HasKey(a => a.Id);

        builder.Property(a => a.FullName)
            .IsRequired()
            .HasMaxLength(150);

        builder.Property(a => a.Email)
            .IsRequired()
            .HasMaxLength(255);

        builder.HasIndex(a => a.Email)
            .IsUnique();

        builder.Property(a => a.PasswordHash)
            .IsRequired()
            .HasMaxLength(500);

        builder.Property(a => a.Phone)
            .HasMaxLength(20);

        builder.Property(a => a.CreatedAt)
            .IsRequired();

        // Relations
        builder.HasMany(a => a.Subscriptions)
            .WithOne(s => s.Admin)
            .HasForeignKey(s => s.AdminId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasMany(a => a.Payments)
            .WithOne(p => p.Admin)
            .HasForeignKey(p => p.AdminId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
