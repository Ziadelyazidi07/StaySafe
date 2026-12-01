using Surveillance_Platform.Models.Enums;

namespace Surveillance_Platform.DTO.Subscriptions;

public record SubscriptionResponseDto(
    Guid Id,
    SubscriptionStatus Status,
    DateTime CreatedAt,
    DateTime? StartDate,
    DateTime? EndDate,
    Guid PlanId,
    string PlanName,
    decimal PlanPrice,
    int PlanDurationInDays
);