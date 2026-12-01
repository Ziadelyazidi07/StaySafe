import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UsersService } from '../../core/services/admin.services';
import { SyncedUser } from '../../core/models/models';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">

      <!-- Header -->
      <div class="page-header">
        <div>
          <h2>Users</h2>
          <p class="subtitle">{{ filtered.length }} users found</p>
        </div>
        <input [(ngModel)]="search" (ngModelChange)="filter()"
               placeholder="Search by name or email..."
               class="search-input">
      </div>

      <!-- Alerts -->
      <div *ngIf="success" class="alert-success">
        <i class="bi bi-check-circle-fill"></i> {{ success }}
      </div>
      <div *ngIf="error" class="alert-error">
        <i class="bi bi-exclamation-triangle-fill"></i> {{ error }}
      </div>

      <!-- Loading -->
      <div *ngIf="isLoading" class="loading">
        <div class="spinner"></div>
      </div>

      <!-- Table -->
      <div *ngIf="!isLoading" class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>User</th>
              <th>Phone</th>
              <th>Role</th>
              <th>Status</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let user of filtered">
              <td>
                <div class="user-cell">
                  <div class="avatar">{{ initials(user.fullName) }}</div>
                  <div>
                    <div class="user-name">{{ user.fullName }}</div>
                    <div class="user-email">{{ user.email }}</div>
                  </div>
                </div>
              </td>
              <td class="muted">{{ user.phone || '—' }}</td>
              <td>
                <span class="badge" [class.badge-admin]="user.role === 'Admin'">
                  {{ user.role }}
                </span>
              </td>
              <td>
                <span class="status-badge" [class.active]="user.active" [class.inactive]="!user.active">
                  {{ user.active ? 'Active' : 'Blocked' }}
                </span>
              </td>
              <td class="muted">{{ user.createdAt | date:'MMM d, y' }}</td>
              <td>
                <div class="actions">
                  <button (click)="toggleActive(user)"
                          class="btn-icon"
                          [title]="user.active ? 'Block user' : 'Activate user'"
                          [style.color]="user.active ? '#f87171' : '#22c55e'">
                    <i [class]="'bi '+(user.active ? 'bi-slash-circle' : 'bi-check-circle')"></i>
                  </button>
                  <button (click)="confirmDelete(user)"
                          class="btn-icon" title="Delete user" style="color:#f87171">
                    <i class="bi bi-trash3"></i>
                  </button>
                </div>
              </td>
            </tr>
            <tr *ngIf="filtered.length === 0">
              <td colspan="6" class="empty">No users found.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Delete confirm modal -->
      <div *ngIf="userToDelete" class="modal-overlay">
        <div class="modal">
          <div class="modal-icon"><i class="bi bi-trash3-fill"></i></div>
          <h3>Delete User?</h3>
          <p>Are you sure you want to delete <strong>{{ userToDelete.email }}</strong>?<br>This action cannot be undone.</p>
          <div class="modal-actions">
            <button (click)="userToDelete = null" class="btn-secondary">Cancel</button>
            <button (click)="deleteUser()" class="btn-danger" [disabled]="isDeleting">
              <span *ngIf="isDeleting" class="spinner-sm"></span>
              {{ isDeleting ? 'Deleting...' : 'Delete' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page { display: flex; flex-direction: column; gap: 1.5rem; }
    .page-header { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem; }
    .page-header h2 { font-weight: 800; color: var(--text); font-size: 1.3rem; margin: 0; }
    .subtitle { color: var(--text-muted); font-size: 0.82rem; margin: 0.2rem 0 0; }
    .search-input {
      background: var(--surface); border: 1px solid var(--border);
      color: var(--text); padding: 0.6rem 1rem; border-radius: 10px;
      font-size: 0.88rem; outline: none; min-width: 250px;
    }
    .search-input:focus { border-color: var(--amber); }
    .search-input::placeholder { color: var(--text-muted); }

    .alert-success {
      background: rgba(34,197,94,0.08); border: 1px solid rgba(34,197,94,0.25);
      color: #4ade80; padding: 0.75rem 1rem; border-radius: 10px;
      display: flex; align-items: center; gap: 0.5rem; font-size: 0.88rem;
    }
    .alert-error {
      background: rgba(248,113,113,0.08); border: 1px solid rgba(248,113,113,0.25);
      color: #f87171; padding: 0.75rem 1rem; border-radius: 10px;
      display: flex; align-items: center; gap: 0.5rem; font-size: 0.88rem;
    }

    .loading { display: flex; justify-content: center; padding: 3rem; }
    .spinner {
      width: 32px; height: 32px; border-radius: 50%;
      border: 3px solid var(--amber); border-right-color: transparent;
      animation: spin 0.8s linear infinite;
    }
    .spinner-sm {
      display: inline-block; width: 14px; height: 14px; border-radius: 50%;
      border: 2px solid rgba(255,255,255,0.3); border-top-color: white;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    .table-wrap {
      background: var(--surface); border: 1px solid var(--border);
      border-radius: 14px; overflow: hidden;
    }
    .table { width: 100%; border-collapse: collapse; }
    .table thead tr { border-bottom: 1px solid var(--border); }
    .table th {
      padding: 0.9rem 1rem; text-align: left;
      font-size: 0.75rem; font-weight: 700; color: var(--text-muted);
      text-transform: uppercase; letter-spacing: 0.05em;
    }
    .table td { padding: 0.9rem 1rem; border-bottom: 1px solid rgba(255,255,255,0.04); }
    .table tbody tr:last-child td { border-bottom: none; }
    .table tbody tr:hover { background: rgba(255,255,255,0.02); }

    .user-cell { display: flex; align-items: center; gap: 0.75rem; }
    .avatar {
      width: 34px; height: 34px; border-radius: 50%;
      background: var(--amber); color: #000;
      display: flex; align-items: center; justify-content: center;
      font-weight: 800; font-size: 0.75rem; flex-shrink: 0;
    }
    .user-name { font-weight: 600; color: var(--text); font-size: 0.88rem; }
    .user-email { color: var(--text-muted); font-size: 0.78rem; }
    .muted { color: var(--text-muted); font-size: 0.85rem; }

    .badge {
      padding: 0.2rem 0.6rem; border-radius: 6px; font-size: 0.73rem; font-weight: 700;
      background: rgba(255,255,255,0.08); color: var(--text-muted);
    }
    .badge-admin { background: rgba(245,158,11,0.15); color: var(--amber); }

    .status-badge {
      padding: 0.25rem 0.7rem; border-radius: 20px;
      font-size: 0.75rem; font-weight: 700;
    }
    .status-badge.active   { background: rgba(34,197,94,0.12);   color: #22c55e; }
    .status-badge.inactive { background: rgba(248,113,113,0.12); color: #f87171; }

    .actions { display: flex; gap: 0.5rem; }
    .btn-icon {
      background: none; border: none; cursor: pointer;
      padding: 0.4rem; border-radius: 6px; font-size: 1rem;
      transition: background 0.2s;
    }
    .btn-icon:hover { background: rgba(255,255,255,0.08); }

    .empty { text-align: center; color: var(--text-muted); padding: 2rem; }

    .modal-overlay {
      position: fixed; inset: 0; background: rgba(0,0,0,0.7);
      display: flex; align-items: center; justify-content: center; z-index: 100;
    }
    .modal {
      background: var(--surface); border: 1px solid var(--border);
      border-radius: 16px; padding: 2rem; max-width: 380px; width: 90%; text-align: center;
    }
    .modal-icon {
      width: 52px; height: 52px; border-radius: 50%; margin: 0 auto 1rem;
      background: rgba(248,113,113,0.12); border: 2px solid #f87171;
      display: flex; align-items: center; justify-content: center;
      color: #f87171; font-size: 1.4rem;
    }
    .modal h3 { color: #f87171; font-weight: 800; margin: 0 0 0.5rem; }
    .modal p  { color: var(--text-muted); font-size: 0.88rem; margin: 0 0 1.5rem; }
    .modal-actions { display: flex; gap: 0.75rem; }
    .btn-secondary {
      flex: 1; padding: 0.65rem; border-radius: 10px; cursor: pointer; font-weight: 600;
      background: transparent; border: 1px solid var(--border); color: var(--text-muted);
    }
    .btn-danger {
      flex: 1; padding: 0.65rem; border-radius: 10px; cursor: pointer; font-weight: 700;
      background: #f87171; border: none; color: white;
      display: flex; align-items: center; justify-content: center; gap: 0.4rem;
    }
    .btn-danger:disabled { opacity: 0.6; cursor: not-allowed; }
  `]
})
export class Users implements OnInit {
  users: SyncedUser[] = [];
  filtered: SyncedUser[] = [];
  search = '';
  isLoading = true;
  isDeleting = false;
  success = '';
  error = '';
  userToDelete: SyncedUser | null = null;

  constructor(private usersService: UsersService) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.isLoading = true;
    this.usersService.getAll().subscribe({
      next: (users) => {
        this.users = users;
        this.filtered = users;
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; this.error = 'Failed to load users.'; }
    });
  }

  filter() {
    const q = this.search.toLowerCase();
    this.filtered = this.users.filter(u =>
      u.fullName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  }

  toggleActive(user: SyncedUser) {
    this.usersService.toggleActive(user.userId).subscribe({
      next: (updated) => {
        user.active = updated.active;
        this.success = `User ${updated.active ? 'activated' : 'blocked'} successfully.`;
        setTimeout(() => this.success = '', 3000);
      },
      error: () => { this.error = 'Action failed.'; }
    });
  }

  confirmDelete(user: SyncedUser) {
    this.userToDelete = user;
  }

  deleteUser() {
    if (!this.userToDelete) return;
    this.isDeleting = true;
    this.usersService.delete(this.userToDelete.userId).subscribe({
      next: () => {
        this.users = this.users.filter(u => u.userId !== this.userToDelete!.userId);
        this.filter();
        this.isDeleting = false;
        this.userToDelete = null;
        this.success = 'User deleted successfully.';
        setTimeout(() => this.success = '', 3000);
      },
      error: () => { this.isDeleting = false; this.error = 'Delete failed.'; }
    });
  }

  initials(name: string): string {
    return name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '?';
  }
}

