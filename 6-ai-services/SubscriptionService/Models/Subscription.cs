using System;

namespace SubscriptionService.Models
{
    public class Subscription
    {
        public int Id { get; set; }
        public string UserEmail { get; set; } = string.Empty;
        
        // "Free" ou "Premium"
        public string Tier { get; set; } = "Free"; 
        
        public bool IsActive { get; set; } = true;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}