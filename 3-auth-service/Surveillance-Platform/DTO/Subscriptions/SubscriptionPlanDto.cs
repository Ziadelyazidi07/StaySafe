namespace Surveillance_Platform.DTO;

public record SubscriptionPlanDto(
    Guid Id,
    string Name,
    decimal Price,
    int DurationInDays,
    string? Description
);