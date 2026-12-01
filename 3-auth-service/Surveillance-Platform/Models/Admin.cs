using System.ComponentModel.DataAnnotations;

namespace Surveillance_Platform.Models;

public class Admin
{
    public Guid Id { get; set; } = Guid.NewGuid();

    [Required, MaxLength(150)]
    public string FullName { get; set; } = default!;

    [Required, MaxLength(255), EmailAddress]
    public string Email { get; set; } = default!;

    [Required, MaxLength(500)]
    public string PasswordHash { get; set; } = default!;

    [MaxLength(20)]
    public string? Phone { get; set; }
    
    public string Role { get; set; } = "User";
    
    public bool IsActive { get; set; } = false;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public string? EmailConfirmationToken { get; set; }
    public string? PasswordResetToken { get; set; }
    public DateTime? PasswordResetTokenExpiry { get; set; }

    public ICollection<Subscription> Subscriptions { get; set; } = new List<Subscription>();
    public ICollection<Payment> Payments { get; set; } = new List<Payment>();
    public ICollection<RefreshToken> RefreshTokens { get; set; } = new List<RefreshToken>();
}
