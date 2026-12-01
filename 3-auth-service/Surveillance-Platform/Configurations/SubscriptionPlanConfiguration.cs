using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Surveillance_Platform.Models;

namespace Surveillance_Platform.Configurations;

public class SubscriptionPlanConfiguration : IEntityTypeConfiguration<SubscriptionPlan>
{
    public void Configure(EntityTypeBuilder<SubscriptionPlan> builder)
    {
        builder.HasKey(p => p.Id);

        builder.Property(p => p.Name)
            .IsRequired()
            .HasMaxLength(50);

        builder.Property(p => p.Price)
            .IsRequired()
            .HasPrecision(10, 2);

        builder.Property(p => p.DurationInDays)
            .IsRequired();

        builder.Property(p => p.Description)
            .HasMaxLength(1000);

        // Seed data (chaque fois que la base est créée, ces plans seront ajoutés)
        builder.HasData(
            new SubscriptionPlan
            {
                Id = Guid.Parse("11111111-1111-1111-1111-111111111111"),
                Name = "Basic",
                Price = 19.99m,
                DurationInDays = 30,
                Description = "Basic monitoring features"
            },
            new SubscriptionPlan
            {
                Id = Guid.Parse("22222222-2222-2222-2222-222222222222"),
                Name = "Pro",
                Price = 49.99m,
                DurationInDays = 30,
                Description = "Advanced monitoring features"
            },
            new SubscriptionPlan
            {
                Id = Guid.Parse("33333333-3333-3333-3333-333333333333"),
                Name = "Enterprise",
                Price = 99.99m,
                DurationInDays = 30,
                Description = "Full platform access"
            }
        );
    }
}
