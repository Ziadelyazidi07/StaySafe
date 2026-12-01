using System.ComponentModel.DataAnnotations;

namespace SubscriptionService.Models
{
    public class SubscriptionPlan
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public string Name { get; set; } = string.Empty; // Standard, Premium, Enterprise

        [Required]
        public decimal PriceMonthly { get; set; }

        [Required]
        public int MaxCameras { get; set; } // Limite technique du nombre de caméras

        [Required]
        public int VideoRetentionDays { get; set; } // Nombre de jours de rétention des clips sur MinIO

        public string? StripePriceId { get; set; } // L'identifiant de prix généré par Stripe
    }
}