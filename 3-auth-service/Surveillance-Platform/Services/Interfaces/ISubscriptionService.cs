using Surveillance_Platform.DTO.Payment;
using Surveillance_Platform.DTO.Subscriptions;

namespace Surveillance_Platform.Services.Interfaces;

public interface ISubscriptionService
{
    Task<SubscriptionResponseDto> StartPendingAsync(Guid adminId, Guid planId);
    Task<SubscriptionResponseDto?> GetLatestAsync(Guid adminId);
    Task<SubscriptionResponseDto> ConfirmPaymentAsync(Guid adminId, ConfirmPaymentDto dto);
    Task CancelAsync(Guid adminId);
}
