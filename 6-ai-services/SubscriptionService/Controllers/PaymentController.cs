using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Stripe.Checkout;
using SubscriptionService.Data;
using System.Threading.Tasks;

namespace SubscriptionService.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PaymentController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public PaymentController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpPost("create-checkout-session")]
        public async Task<IActionResult> CreateCheckoutSession([FromBody] CheckoutRequest request)
        {
            // 1. Vérifier si le plan demandé existe bien dans notre catalogue BDD
            var plan = await _context.SubscriptionPlans
                .FirstOrDefaultAsync(p => p.Name.ToLower() == request.PlanName.ToLower());

            if (plan == null)
            {
                return BadRequest(new { message = "Le plan d'abonnement demandé est introuvable." });
            }

            // 2. Définir les options de la session Stripe Checkout
            var options = new SessionCreateOptions
            {
                PaymentMethodTypes = new List<string> { "card" },
                Mode = "subscription", // Mode abonnement mensuel automatique
                CustomerEmail = request.UserEmail,
                LineItems = new List<SessionLineItemOptions>
                {
                    new SessionLineItemOptions
                    {
                        PriceData = new SessionLineItemPriceDataOptions
                        {
                            Currency = "eur",
                            UnitAmount = (long)(plan.PriceMonthly * 100), // Stripe fonctionne en centimes
                            Recurring = new SessionLineItemPriceDataRecurringOptions
                            {
                                Interval = "month" // Prélèvement mensuel automatique
                            },
                            ProductData = new SessionLineItemPriceDataProductDataOptions
                            {
                                Name = $"StaySafe AI - Formule {plan.Name}",
                                Description = $"Accès jusqu'à {plan.MaxCameras} caméras. Rétention : {plan.VideoRetentionDays} jours."
                            }
                        },
                        Quantity = 1,
                    },
                },
                // Redirections vers le futur frontend Angular
                SuccessUrl = $"http://localhost:4200/profile?session_id={{CHECKOUT_SESSION_ID}}",
                CancelUrl = "http://localhost:4200/pricing",
            };

            var service = new SessionService();
            Session session = await service.CreateAsync(options);

            // 3. Retourner l'URL Stripe vers laquelle Angular va rediriger l'utilisateur
            return Ok(new { checkoutUrl = session.Url });
        }
    }

    // DTO pour la requête
    public class CheckoutRequest
    {
        public string UserEmail { get; set; } = string.Empty;
        public string PlanName { get; set; } = string.Empty; // Standard, Premium ou Enterprise
    }
}