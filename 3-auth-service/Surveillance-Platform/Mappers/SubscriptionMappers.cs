using Surveillance_Platform.DTO.Subscriptions;
using Surveillance_Platform.Models;

namespace Surveillance_Platform.Mappers;

public static class SubscriptionMappers
{
    public static SubscriptionResponseDto ToDto(this Subscription s) => new(
        s.Id,
        s.Status,
        s.CreatedAt,
        s.StartDate,
        s.EndDate,
        s.PlanId,
        s.Plan.Name,
        s.Plan.Price,
        s.Plan.DurationInDays
    );
}