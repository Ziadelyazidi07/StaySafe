using System.ComponentModel.DataAnnotations;

namespace Surveillance_Platform.Models;

public class SubscriptionPlan
{
    public Guid Id { get; set; } = Guid.NewGuid();

    [Required, MaxLength(50)]
    public string Name { get; set; } = default!;

    [Range(0, 999999)]
    public decimal Price { get; set; }

    [Range(1, 3650)]
    public int DurationInDays { get; set; }

    [MaxLength(1000)]
    public string? Description { get; set; }

    public ICollection<Subscription> Subscriptions { get; set; } = new List<Subscription>();
}
