using System.ComponentModel.DataAnnotations;
using Surveillance_Platform.Models.Enums;

namespace Surveillance_Platform.Models;

public class Payment
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid AdminId { get; set; }
    public Admin Admin { get; set; } = default!;

    public Guid SubscriptionId { get; set; }
    public Subscription Subscription { get; set; } = default!;

    public decimal Amount { get; set; }

    [Required, MaxLength(3)]
    public string Currency { get; set; } = "USD";

    public PaymentMethod PaymentMethod { get; set; }
    public PaymentStatus Status { get; set; } = PaymentStatus.Pending;

    public string? TransactionId { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
