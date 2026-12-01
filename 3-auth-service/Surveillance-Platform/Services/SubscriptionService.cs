using Surveillance_Platform.DTO.Payment;
using Surveillance_Platform.DTO.Subscriptions;
using Surveillance_Platform.Mappers;
using Surveillance_Platform.Models;
using Surveillance_Platform.Models.Enums;
using Surveillance_Platform.Repositories.Interfaces;
using Surveillance_Platform.Services.Interfaces;

namespace Surveillance_Platform.Services;

public class SubscriptionService : ISubscriptionService
{
    private readonly IUnitOfWork _uow;
    private readonly IPaymentService _paymentService;
    private readonly IEventPublisher _events;

    public SubscriptionService(IUnitOfWork uow, IPaymentService paymentService, IEventPublisher events)
    {
        _uow            = uow;
        _paymentService = paymentService;
        _events         = events;
    }

    public async Task<SubscriptionResponseDto> StartPendingAsync(Guid adminId, Guid planId)
    {
        var existing = await _uow.Subscriptions.GetPendingByAdminAsync(adminId);
        if (existing != null) return existing.ToDto();

        var plan = await _uow.Plans.GetByIdAsync(planId)
            ?? throw new InvalidOperationException("Plan not found.");

        var sub = new Subscription
        {
            AdminId   = adminId,
            PlanId    = plan.Id,
            Plan      = plan,
            Status    = SubscriptionStatus.Pending,
            CreatedAt = DateTime.UtcNow
        };

        await _uow.Subscriptions.AddAsync(sub);
        await _uow.SaveChangesAsync();

        return sub.ToDto();
    }

    public async Task CancelAsync(Guid adminId)
    {
        var sub = await _uow.Subscriptions.GetLatestByAdminAsync(adminId)
            ?? throw new KeyNotFoundException("No active subscription found.");

        if (sub.Status != SubscriptionStatus.Active)
            throw new InvalidOperationException("No active subscription to cancel.");

        sub.Status  = SubscriptionStatus.Cancelled;
        sub.EndDate = DateTime.UtcNow;
        await _uow.SaveChangesAsync();
    }

    public async Task<SubscriptionResponseDto?> GetLatestAsync(Guid adminId)
    {
        var sub = await _uow.Subscriptions.GetLatestByAdminAsync(adminId);
        return sub?.ToDto();
    }

    public async Task<SubscriptionResponseDto> ConfirmPaymentAsync(Guid adminId, ConfirmPaymentDto dto)
    {
        // Include Plan + Admin dans la requête
        var subscription = await _uow.Subscriptions.GetByIdWithPlanAsync(dto.SubscriptionId, adminId)
            ?? throw new KeyNotFoundException("Subscription not found.");

        if (subscription.Status != SubscriptionStatus.Pending)
            throw new InvalidOperationException("Subscription is not pending.");

        // Récupérer l'admin séparément pour éviter le NullReference
        var admin = await _uow.Admins.GetByIdAsync(adminId)
            ?? throw new KeyNotFoundException("User not found.");

        // Créer le paiement
        var payment = _paymentService.BuildCompletedPayment(adminId, subscription, dto.PaymentMethod);
        await _uow.Payments.AddAsync(payment);

        // Expirer les anciennes souscriptions actives
        var actives = await _uow.Subscriptions.GetActivesByAdminAsync(adminId, subscription.Id);
        var now = DateTime.UtcNow;
        foreach (var old in actives)
        {
            old.Status  = SubscriptionStatus.Expired;
            old.EndDate ??= now;
        }

        // Activer la nouvelle souscription
        subscription.Status    = SubscriptionStatus.Active;
        subscription.StartDate = now;
        subscription.EndDate   = now.AddDays(subscription.Plan.DurationInDays);

        await _uow.SaveChangesAsync();

        // Publier les événements APRÈS SaveChanges (plus de risque de crash avant)
        _events.Publish("payment.completed", new
        {
            PaymentId      = payment.Id.ToString(),
            UserId         = adminId.ToString(),
            UserEmail      = admin.Email,
            UserName       = admin.FullName,
            SubscriptionId = subscription.Id.ToString(),
            PlanName       = subscription.Plan.Name,
            Amount         = payment.Amount,
            Currency       = payment.Currency,
            PaymentMethod  = payment.PaymentMethod.ToString(),
            Status         = "Completed",
            TransactionId  = payment.TransactionId,
            CreatedAt      = payment.CreatedAt
        });

        _events.Publish("subscription.confirmed", new
        {
            SubscriptionId = subscription.Id.ToString(),
            UserId         = adminId.ToString(),
            UserEmail      = admin.Email,
            UserName       = admin.FullName,
            PlanName       = subscription.Plan.Name,
            PlanPrice      = subscription.Plan.Price,
            Status         = "Active",
            StartDate      = subscription.StartDate,
            EndDate        = subscription.EndDate,
            CreatedAt      = subscription.CreatedAt
        });

        return subscription.ToDto();
    }
}