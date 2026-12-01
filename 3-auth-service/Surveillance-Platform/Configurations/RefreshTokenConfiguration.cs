using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Surveillance_Platform.Models;

namespace Surveillance_Platform.Configurations;

public class RefreshTokenConfiguration : IEntityTypeConfiguration<RefreshToken>
{
    public void Configure(EntityTypeBuilder<RefreshToken> builder)
    {
        builder.HasKey(r => r.Id);

        builder.Property(r => r.Token)
            .IsRequired()
            .HasMaxLength(500);

        // Index unique impossible d'avoir 2 fois le même token
        builder.HasIndex(r => r.Token)
            .IsUnique();

        builder.Property(r => r.CreatedAt).IsRequired();
        builder.Property(r => r.ExpiresAt).IsRequired();

        builder.HasOne(r => r.Admin)
            .WithMany(a => a.RefreshTokens) 
            .HasForeignKey(r => r.AdminId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}