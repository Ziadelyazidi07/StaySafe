using System.ComponentModel.DataAnnotations;

namespace Surveillance_Platform.DTO.Subscriptions;

public record StartSubscriptionDto(
    [Required]
    Guid PlanId
);