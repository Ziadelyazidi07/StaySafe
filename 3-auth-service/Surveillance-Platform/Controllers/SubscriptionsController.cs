using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Surveillance_Platform.DTO.Subscriptions;
using Surveillance_Platform.Helpers;
using Surveillance_Platform.Services.Interfaces;

namespace Surveillance_Platform.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class SubscriptionsController : ControllerBase
{
    private readonly ISubscriptionService _subscriptionService;

    public SubscriptionsController(ISubscriptionService subscriptionService)
        => _subscriptionService = subscriptionService;

    //Démarre une souscription en état Pending
    [HttpPost("start")]
    public async Task<IActionResult> Start([FromBody] StartSubscriptionDto dto)
    {
        var adminId = AuthHelpers.GetAdminId(User);
        var result = await _subscriptionService.StartPendingAsync(adminId, dto.PlanId);
        return Ok(result);
    }

    //Récupère la dernière souscription de l'utilisateur connecté
    [HttpGet("my")]
    public async Task<IActionResult> My()
    {
        var adminId = AuthHelpers.GetAdminId(User);
        var result = await _subscriptionService.GetLatestAsync(adminId);
        return result is null ? NotFound("No subscription found.") : Ok(result);
    }

    [HttpDelete("my")]
    public async Task<IActionResult> Cancel()
    {
        var adminId = AuthHelpers.GetAdminId(User);
        await _subscriptionService.CancelAsync(adminId);
        return Ok(new { message = "Subscription cancelled successfully." });
    }
}
