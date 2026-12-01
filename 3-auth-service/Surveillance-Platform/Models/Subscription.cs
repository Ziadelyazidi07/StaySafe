using Surveillance_Platform.Models.Enums;

namespace Surveillance_Platform.Models;

public class Subscription
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid AdminId { get; set; }
    public Admin Admin { get; set; } = default!;

    public Guid PlanId { get; set; }
    public SubscriptionPlan Plan { get; set; } = default!;

    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }

    public SubscriptionStatus Status { get; set; } = SubscriptionStatus.Pending;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<Payment> Payments { get; set; } = new List<Payment>();
}
