using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Surveillance_Platform.DTO.Profile;
using Surveillance_Platform.Helpers;
using Surveillance_Platform.Models;
using Surveillance_Platform.Repositories.Interfaces;

namespace Surveillance_Platform.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]  
public class ProfileController : ControllerBase
{
    private readonly IUnitOfWork _uow;
    private readonly PasswordHasher<Admin> _hasher;

    public ProfileController(IUnitOfWork uow, PasswordHasher<Admin> hasher)
    {
        _uow = uow;
        _hasher = hasher;
    }

    // GET /api/profile
    [HttpGet]
    public async Task<ActionResult<ProfileResponseDto>> GetProfile()
    {
        var adminId = AuthHelpers.GetAdminId(User);
        var admin = await _uow.Admins.GetByIdAsync(adminId)
            ?? throw new KeyNotFoundException("Account not found.");

        return Ok(new ProfileResponseDto(
            admin.Id,
            admin.FullName,
            admin.Email,
            admin.Phone,
            admin.CreatedAt,
            admin.IsActive
        ));
    }

    // PUT /api/profile
    [HttpPut]
    public async Task<ActionResult<ProfileResponseDto>> UpdateProfile(UpdateProfileDto dto)
    {
        var adminId = AuthHelpers.GetAdminId(User);
        var admin = await _uow.Admins.GetByIdAsync(adminId)
            ?? throw new KeyNotFoundException("Account not found.");

        admin.FullName = dto.FullName.Trim();
        admin.Phone = dto.Phone?.Trim();

        // ← AJOUTER CE BLOC
        if (!string.IsNullOrWhiteSpace(dto.NewPassword))
        {
            admin.PasswordHash = _hasher.HashPassword(admin, dto.NewPassword);
            // Révoquer tous les refresh tokens pour sécurité
            await _uow.RefreshTokens.RevokeAllByAdminAsync(adminId);
        }

        await _uow.SaveChangesAsync();

        return Ok(new ProfileResponseDto(
            admin.Id, admin.FullName, admin.Email,
            admin.Phone, admin.CreatedAt, admin.IsActive
        ));
    }

    // DELETE /api/profile
    [HttpDelete]
    public async Task<IActionResult> DeleteAccount()
    {
        var adminId = AuthHelpers.GetAdminId(User);
        var admin = await _uow.Admins.GetByIdAsync(adminId)
            ?? throw new KeyNotFoundException("Account not found.");

        // Supprime tous les refresh tokens d'abord
        await _uow.RefreshTokens.RevokeAllByAdminAsync(adminId);

        // Supprime le compte
        await _uow.Admins.DeleteAsync(admin);
        await _uow.SaveChangesAsync();

        return Ok(new { message = "Account deleted successfully." });
    }
}