using Surveillance_Platform.DTO.Payment;
using Surveillance_Platform.Models;

namespace Surveillance_Platform.Mappers;

public static class PaymentMappers
{
    public static PaymentResponseDto ToDto(this Payment p) => new(
        p.Id,
        p.SubscriptionId,
        p.Amount,
        p.Currency,
        p.PaymentMethod,
        p.Status,
        p.TransactionId,
        p.CreatedAt
    );
}