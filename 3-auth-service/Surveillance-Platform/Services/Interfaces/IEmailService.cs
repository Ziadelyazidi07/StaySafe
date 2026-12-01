namespace Surveillance_Platform.Services.Interfaces;

public interface IEmailService
{
    Task SendConfirmationEmailAsync(string toEmail, string fullName, string confirmationLink);
    Task SendResetPasswordEmailAsync(string toEmail, string fullName, string resetLink);
    Task SendSubscriptionExpiringEmailAsync(string toEmail, string fullName, string planName, DateTime expiryDate, int daysLeft);

    Task SendSubscriptionExpiredEmailAsync(string toEmail, string fullName, string planName);
}