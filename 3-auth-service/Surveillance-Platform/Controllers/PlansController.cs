using Microsoft.AspNetCore.Mvc;
using Surveillance_Platform.DTO;
using Surveillance_Platform.Mappers;
using Surveillance_Platform.Repositories.Interfaces;

namespace Surveillance_Platform.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PlansController : ControllerBase
{
    private readonly IUnitOfWork _uow;

    public PlansController(IUnitOfWork uow) => _uow = uow;

    //Liste publique des plans
    [HttpGet]
    public async Task<ActionResult<IEnumerable<SubscriptionPlanDto>>> GetPlans()
    {
        var plans = await _uow.Plans.GetAllActiveAsync();
        return Ok(plans.Select(p => p.ToDto()));
    }
}
