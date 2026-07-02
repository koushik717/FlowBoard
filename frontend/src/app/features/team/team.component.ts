import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { UserService } from '../../core/services/user.service';
import { User } from '../../core/models/models';
import { SpinnerComponent } from '../../shared/components/spinner/spinner.component';

@Component({
  selector: 'app-team',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatSnackBarModule, SpinnerComponent],
  templateUrl: './team.component.html',
  styleUrl: './team.component.scss'
})
export class TeamComponent implements OnInit {
  private userService = inject(UserService);
  private snackBar = inject(MatSnackBar);

  isLoading = signal(true);
  users = signal<User[]>([]);

  avatarGradients = [
    'linear-gradient(135deg, #6366f1, #4f46e5)',
    'linear-gradient(135deg, #06b6d4, #0891b2)',
    'linear-gradient(135deg, #10b981, #059669)',
    'linear-gradient(135deg, #f59e0b, #d97706)',
    'linear-gradient(135deg, #ef4444, #dc2626)',
    'linear-gradient(135deg, #a855f7, #7c3aed)',
    'linear-gradient(135deg, #ec4899, #db2777)',
    'linear-gradient(135deg, #14b8a6, #0d9488)',
  ];

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.isLoading.set(true);
    this.userService.getAll().subscribe({
      next: (data) => {
        this.users.set(data);
        this.isLoading.set(false);
      },
      error: () => {
        this.snackBar.open('Failed to load team members', 'Dismiss', { duration: 4000 });
        this.isLoading.set(false);
      }
    });
  }

  getGradient(index: number): string {
    return this.avatarGradients[index % this.avatarGradients.length];
  }

  getInitials(username: string): string {
    return username.slice(0, 2).toUpperCase();
  }

  getRoleClass(role: string): string {
    const map: Record<string, string> = {
      ADMIN: 'role-admin',
      MANAGER: 'role-manager',
      USER: 'role-user',
      DEVELOPER: 'role-developer',
    };
    return map[role?.toUpperCase()] || 'role-user';
  }
}
