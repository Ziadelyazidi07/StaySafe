namespace Surveillance_Platform.Services.Interfaces;

public interface ISubscriptionNotificationService
{
    Task CheckAndNotifyExpiringSubscriptionsAsync();
}