using Surveillance_Platform.DTO.Payment;
using Surveillance_Platform.Mappers;
using Surveillance_Platform.Models;
using Surveillance_Platform.Models.Enums;
using Surveillance_Platform.Repositories.Interfaces;
using Surveillance_Platform.Services.Interfaces;

namespace Surveillance_Platform.Services;

public class PaymentService : IPaymentService
{
    private readonly IUnitOfWork _uow;

    public PaymentService(IUnitOfWork uow) => _uow = uow;

    public async Task<IEnumerable<PaymentResponseDto>> GetByAdminAsync(Guid adminId)
    {
        var payments = await _uow.Payments.GetByAdminAsync(adminId);
        return payments.Select(p => p.ToDto());
    }


    public Payment BuildCompletedPayment(Guid adminId, Subscription subscription, PaymentMethod method)
        => new()
        {
            AdminId = adminId,
            SubscriptionId = subscription.Id,
            Amount = subscription.Plan.Price,
            Currency = "USD",
            PaymentMethod = method,
            Status = PaymentStatus.Completed,
            TransactionId = Guid.NewGuid().ToString("N"),
            CreatedAt = DateTime.UtcNow
        };
}
