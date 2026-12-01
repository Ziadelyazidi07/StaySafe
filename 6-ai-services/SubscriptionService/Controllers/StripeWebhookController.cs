using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Stripe;
using SubscriptionService.Data;
using SubscriptionService.Services;
using System;
using System.IO;
using System.Threading.Tasks;

namespace SubscriptionService.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class StripeWebhookController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly RabbitMqService _rabbitMqService;
        private readonly IConfiguration _configuration;

        public StripeWebhookController(
            ApplicationDbContext context, 
            RabbitMqService rabbitMqService, 
            IConfiguration configuration)
        {
            _context = context;
            _rabbitMqService = rabbitMqService;
            _configuration = configuration;
        }

        [HttpPost]
        public async Task<IActionResult> Index()
        {
            var json = await new StreamReader(HttpContext.Request.Body).ReadToEndAsync();
            var stripeSignature = Request.Headers["Stripe-Signature"];
            var webhookSecret = _configuration["Stripe:WebhookSecret"];

            try
            {
                // Vérification de la signature de l'événement Stripe
                var stripeEvent = EventUtility.ConstructEvent(json, stripeSignature, webhookSecret);

                // Interception des événements de souscription réussie
                if (stripeEvent.Type == EventTypes.CustomerSubscriptionCreated || 
                    stripeEvent.Type == EventTypes.InvoicePaymentSucceeded)
                {
                    var subscription = stripeEvent.Data.Object as Stripe.Subscription;
                    if (subscription != null)
                    {
                        var customerService = new CustomerService();
                        var customer = await customerService.GetAsync(subscription.CustomerId);
                        var userEmail = customer.Email;

                        if (!string.IsNullOrEmpty(userEmail))
                        {
                            string targetTier = "Premium"; 
                            await HandleUserSubscriptionUpgrade(userEmail, targetTier);
                        }
                    }
                }

                return Ok();
            }
            catch (StripeException ex)
            {
                Console.WriteLine($"❌ [STRIPE WEBHOOK ERROR] {ex.Message}");
                return BadRequest();
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ [SYSTEM ERROR] {ex.Message}");
                return StatusCode(500);
            }
        }

        private async Task HandleUserSubscriptionUpgrade(string userEmail, string tierName)
        {
            // 1. Recherche de la souscription existante dans PostgreSQL
            var localSub = await _context.Subscriptions
                .FirstOrDefaultAsync(s => s.UserEmail == userEmail);

            if (localSub != null)
            {
                localSub.Tier = tierName;
            }
            else
            {
                // Création stricte basée uniquement sur les propriétés de base globales
                var newSubscription = new SubscriptionService.Models.Subscription
                {
                    UserEmail = userEmail,
                    Tier = tierName
                };
                _context.Subscriptions.Add(newSubscription);
            }

            await _context.SaveChangesAsync();
            Console.WriteLine($"💾 [DATABASE] Abonnement mis à jour en '{tierName}' pour {userEmail}.");

            // 2. Publication de l'événement asynchrone sur ton RabbitMqService personnalisé
            var rabbitMessage = new
            {
                UserEmail = userEmail,
                NewTier = tierName,
                Timestamp = DateTime.UtcNow
            };

            await _rabbitMqService.PublishSubscriptionUpdatedAsync(rabbitMessage);
        }
    }
}