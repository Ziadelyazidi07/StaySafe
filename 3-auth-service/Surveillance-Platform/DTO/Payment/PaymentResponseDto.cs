using Surveillance_Platform.Models.Enums;

namespace Surveillance_Platform.DTO.Payment;

public record PaymentResponseDto(
    Guid Id,
    Guid SubscriptionId,
    decimal Amount,
    string Currency,
    PaymentMethod PaymentMethod,
    PaymentStatus Status,
    string? TransactionId,
    DateTime CreatedAt
);