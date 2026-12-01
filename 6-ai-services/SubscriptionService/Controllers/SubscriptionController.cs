using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SubscriptionService.Data;
using SubscriptionService.Models;
using SubscriptionService.Services;

namespace SubscriptionService.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SubscriptionController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly RabbitMqService _rabbitMqService;

        // On injecte le RabbitMqService en plus du DbContext
        public SubscriptionController(ApplicationDbContext context, RabbitMqService rabbitMqService)
        {
            _context = context;
            _rabbitMqService = rabbitMqService;
        }

        // GET: api/Subscription
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Subscription>>> GetSubscriptions()
        {
            return await _context.Subscriptions.ToListAsync();
        }

        // POST: api/Subscription
        [HttpPost]
        public async Task<ActionResult<Subscription>> CreateSubscription(Subscription subscription)
        {
            bool emailExists = await _context.Subscriptions
                .AnyAsync(s => s.UserEmail == subscription.UserEmail);

            if (emailExists)
            {
                return BadRequest(new { message = $"Un abonnement existe déjà pour l'utilisateur avec l'email : {subscription.UserEmail}" });
            }

            _context.Subscriptions.Add(subscription);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetSubscriptions), new { id = subscription.Id }, subscription);
        }

        // PUT: api/Subscription/update-tier
        [HttpPut("update-tier")]
        public async Task<IActionResult> UpdateSubscriptionTier(string email, string newTier)
        {
            var subscription = await _context.Subscriptions
                .FirstOrDefaultAsync(s => s.UserEmail == email);

            if (subscription == null)
            {
                return NotFound(new { message = $"Aucun abonnement trouvé pour l'adresse email : {email}" });
            }

            subscription.Tier = newTier;
            subscription.IsActive = true; 

            await _context.SaveChangesAsync();

            // 🚀 ENVOI DU MESSAGE À RABBITMQ : On prépare l'événement
            var updateEvent = new
            {
                Event = "SubscriptionTierUpdated",
                UserEmail = subscription.UserEmail,
                NewTier = subscription.Tier,
                UpdatedAt = DateTime.UtcNow
            };

            // On publie de manière asynchrone dans la queue "subscription_events"
            await _rabbitMqService.PublishSubscriptionUpdatedAsync(updateEvent);

            return Ok(new { message = $"L'abonnement de {email} a bien été mis à jour vers l'offre : {newTier}", subscription });
        }
    }
}