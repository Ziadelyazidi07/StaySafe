using System.ComponentModel.DataAnnotations;
using Surveillance_Platform.Models.Enums;

namespace Surveillance_Platform.DTO.Payment;

public record ConfirmPaymentDto(
    [Required]
    Guid SubscriptionId,

    [Required]
    PaymentMethod PaymentMethod
);