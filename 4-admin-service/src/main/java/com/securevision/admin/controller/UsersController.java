package com.securevision.admin.controller;

import com.securevision.admin.entity.SyncedUser;
import com.securevision.admin.service.UserManagementService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/users")
@RequiredArgsConstructor
public class UsersController {

    private final UserManagementService userService;

    // GET /api/admin/users
    @GetMapping
    public ResponseEntity<List<SyncedUser>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    // GET /api/admin/users/{id}
    @GetMapping("/{id}")
    public ResponseEntity<SyncedUser> getUser(@PathVariable String id) {
        return ResponseEntity.ok(userService.getUserById(id));
    }

    // PUT /api/admin/users/{id}/toggle-active
    @PutMapping("/{id}/toggle-active")
    public ResponseEntity<SyncedUser> toggleActive(
            @PathVariable String id,
            Authentication auth) {
        return ResponseEntity.ok(userService.toggleUserActive(id, auth.getName()));
    }

    // PUT /api/admin/users/{id}/role
    @PutMapping("/{id}/role")
    public ResponseEntity<SyncedUser> changeRole(
            @PathVariable String id,
            @RequestBody Map<String, String> body,
            Authentication auth) {
        return ResponseEntity.ok(
                userService.changeUserRole(id, body.get("role"), auth.getName()));
    }

    // DELETE /api/admin/users/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteUser(
            @PathVariable String id,
            Authentication auth) {
        userService.deleteUser(id, auth.getName());
        return ResponseEntity.ok(Map.of("message", "User deleted successfully."));
    }
}
