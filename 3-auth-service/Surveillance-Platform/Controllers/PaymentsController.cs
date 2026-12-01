using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Surveillance_Platform.DTO.Payment;
using Surveillance_Platform.Helpers;
using Surveillance_Platform.Services.Interfaces;

namespace Surveillance_Platform.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PaymentsController : ControllerBase
{
    private readonly ISubscriptionService _subscriptionService;
    private readonly IPaymentService _paymentService;

    public PaymentsController(ISubscriptionService subscriptionService, IPaymentService paymentService)
    {
        _subscriptionService = subscriptionService;
        _paymentService = paymentService;
    }


    [HttpPost("confirm")]
    public async Task<IActionResult> Confirm([FromBody] ConfirmPaymentDto dto)
    {
        var adminId = AuthHelpers.GetAdminId(User);
        var result = await _subscriptionService.ConfirmPaymentAsync(adminId, dto);
        return Ok(result);
    }

    // Historique des paiements de l'utilisateur connecté
    [HttpGet("my")]
    public async Task<IActionResult> MyPayments()
    {
        var adminId = AuthHelpers.GetAdminId(User);
        var result = await _paymentService.GetByAdminAsync(adminId);
        return Ok(result);
    }
}
