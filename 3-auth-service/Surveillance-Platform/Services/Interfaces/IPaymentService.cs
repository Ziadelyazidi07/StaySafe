using Surveillance_Platform.DTO.Payment;
using Surveillance_Platform.Models;
using Surveillance_Platform.Models.Enums;

namespace Surveillance_Platform.Services.Interfaces;

public interface IPaymentService
{
    Task<IEnumerable<PaymentResponseDto>> GetByAdminAsync(Guid adminId);
    Payment BuildCompletedPayment(Guid adminId, Subscription subscription, PaymentMethod method);
}
