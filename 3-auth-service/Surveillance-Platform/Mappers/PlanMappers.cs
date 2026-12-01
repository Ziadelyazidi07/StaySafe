using Surveillance_Platform.DTO;
using Surveillance_Platform.Models;

namespace Surveillance_Platform.Mappers
{
    public static class PlanMappers
    {
        public static SubscriptionPlanDto ToDto(this SubscriptionPlan p) => new(
            p.Id, p.Name, p.Price, p.DurationInDays, p.Description
        );
    }
}
