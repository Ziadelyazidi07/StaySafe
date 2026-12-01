using System.Net;
using System.Net.Mail;
using Surveillance_Platform.Services.Interfaces;

namespace Surveillance_Platform.Services;

public class EmailService : IEmailService
{
    private readonly IConfiguration _config;

    public EmailService(IConfiguration config)
    {
        _config = config;
    }

    public async Task SendConfirmationEmailAsync(
        string toEmail, string fullName, string confirmationLink)
    {
        var smtpHost = _config["EmailSettings:SmtpHost"]!;
        var smtpPort = int.Parse(_config["EmailSettings:SmtpPort"]!);
        var senderEmail = _config["EmailSettings:SenderEmail"]!;
        var senderName = _config["EmailSettings:SenderName"]!;
        var appPassword = _config["EmailSettings:AppPassword"]!;

        using var client = new SmtpClient(smtpHost, smtpPort)
        {
            Credentials = new NetworkCredential(senderEmail, appPassword),
            EnableSsl = true
        };

        var mail = new MailMessage
        {
            From = new MailAddress(senderEmail, senderName),
            Subject = "Confirmez votre compte — Surveillance Platform",
            IsBodyHtml = true,
            Body = $"""
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
                    <h2 style="color: #333;">Bienvenue, {fullName} !</h2>
                    <p>Merci de vous être inscrit sur <strong>Surveillance Platform</strong>.</p>
                    <p>Cliquez sur le bouton ci-dessous pour confirmer votre compte :</p>
                    <a href="{confirmationLink}"
                       style="display: inline-block; padding: 12px 24px;
                              background-color: #4F46E5; color: white;
                              text-decoration: none; border-radius: 6px;
                              font-size: 16px;">
                        Confirmer mon compte
                    </a>
                    <p style="margin-top: 20px; color: #666;">
                        Ce lien expire dans 24 heures.
                    </p>
                    <p style="color: #666;">
                        Si vous n'avez pas créé de compte, ignorez cet email.
                    </p>
                </div>
            """
        };

        mail.To.Add(toEmail);

        await client.SendMailAsync(mail);
    }

    public async Task SendSubscriptionExpiringEmailAsync(
    string toEmail, string fullName, string planName, DateTime expiryDate, int daysLeft)
    {
        var smtpHost = _config["EmailSettings:SmtpHost"]!;
        var smtpPort = int.Parse(_config["EmailSettings:SmtpPort"]!);
        var senderEmail = _config["EmailSettings:SenderEmail"]!;
        var senderName = _config["EmailSettings:SenderName"]!;
        var appPassword = _config["EmailSettings:AppPassword"]!;

        using var client = new SmtpClient(smtpHost, smtpPort)
        {
            Credentials = new NetworkCredential(senderEmail, appPassword),
            EnableSsl = true
        };

        var mail = new MailMessage
        {
            From = new MailAddress(senderEmail, senderName),
            Subject = $" Votre abonnement expire dans {daysLeft} jour(s)",
            IsBodyHtml = true,
            Body = $"""
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
                <h2 style="color: #D97706;"> Abonnement bientôt expiré</h2>
                <p>Bonjour <strong>{fullName}</strong>,</p>
                <p>Votre abonnement <strong>{planName}</strong> expire dans
                   <strong>{daysLeft} jour(s)</strong> le <strong>{expiryDate:dd/MM/yyyy}</strong>.</p>
                <p>Renouvelez maintenant pour ne pas perdre l'accès :</p>
                <a href="{_config["AppSettings:FrontendUrl"]}/subscriptions"
                   style="display: inline-block; padding: 12px 24px;
                          background-color: #D97706; color: white;
                          text-decoration: none; border-radius: 6px;">
                    Renouveler mon abonnement
                </a>
                <p style="color: #666; margin-top: 20px;">
                    Si vous avez des questions, contactez notre support.
                </p>
            </div>
        """
        };

        mail.To.Add(toEmail);
        await client.SendMailAsync(mail);
    }

    public async Task SendSubscriptionExpiredEmailAsync(
        string toEmail, string fullName, string planName)
    {
        var smtpHost = _config["EmailSettings:SmtpHost"]!;
        var smtpPort = int.Parse(_config["EmailSettings:SmtpPort"]!);
        var senderEmail = _config["EmailSettings:SenderEmail"]!;
        var senderName = _config["EmailSettings:SenderName"]!;
        var appPassword = _config["EmailSettings:AppPassword"]!;

        using var client = new SmtpClient(smtpHost, smtpPort)
        {
            Credentials = new NetworkCredential(senderEmail, appPassword),
            EnableSsl = true
        };

        var mail = new MailMessage
        {
            From = new MailAddress(senderEmail, senderName),
            Subject = "Votre abonnement a expiré",
            IsBodyHtml = true,
            Body = $"""
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
                <h2 style="color: #E53E3E;"> Abonnement expiré</h2>
                <p>Bonjour <strong>{fullName}</strong>,</p>
                <p>Votre abonnement <strong>{planName}</strong> a expiré.</p>
                <p>Renouvelez maintenant pour retrouver l'accès à toutes les fonctionnalités :</p>
                <a href="{_config["AppSettings:FrontendUrl"]}/subscriptions"
                   style="display: inline-block; padding: 12px 24px;
                          background-color: #E53E3E; color: white;
                          text-decoration: none; border-radius: 6px;">
                    Renouveler mon abonnement
                </a>
            </div>
        """
        };

        mail.To.Add(toEmail);
        await client.SendMailAsync(mail);
    }

    public async Task SendResetPasswordEmailAsync(
    string toEmail, string fullName, string resetLink)
    {
        var smtpHost = _config["EmailSettings:SmtpHost"]!;
        var smtpPort = int.Parse(_config["EmailSettings:SmtpPort"]!);
        var senderEmail = _config["EmailSettings:SenderEmail"]!;
        var senderName = _config["EmailSettings:SenderName"]!;
        var appPassword = _config["EmailSettings:AppPassword"]!;

        using var client = new SmtpClient(smtpHost, smtpPort)
        {
            Credentials = new NetworkCredential(senderEmail, appPassword),
            EnableSsl = true
        };

        var mail = new MailMessage
        {
            From = new MailAddress(senderEmail, senderName),
            Subject = "Réinitialisation de votre mot de passe — Surveillance Platform",
            IsBodyHtml = true,
            Body = $"""
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
                <h2 style="color: #333;">Réinitialisation du mot de passe</h2>
                <p>Bonjour <strong>{fullName}</strong>,</p>
                <p>Vous avez demandé à réinitialiser votre mot de passe.</p>
                <p>Cliquez sur le bouton ci-dessous :</p>
                <a href="{resetLink}"
                   style="display: inline-block; padding: 12px 24px;
                          background-color: #E53E3E; color: white;
                          text-decoration: none; border-radius: 6px;
                          font-size: 16px;">
                    Réinitialiser mon mot de passe
                </a>
                <p style="margin-top: 20px; color: #666;">
                    Ce lien expire dans <strong>1 heure</strong>.
                </p>
                <p style="color: #666;">
                    Si vous n'avez pas demandé cette réinitialisation, ignorez cet email.
                </p>
            </div>
        """
        };

        mail.To.Add(toEmail);
        await client.SendMailAsync(mail);
    }
}