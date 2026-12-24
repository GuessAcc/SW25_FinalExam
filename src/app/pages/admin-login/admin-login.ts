import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { UiService } from '../../services/ui.service';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin-login.html',
})
export class AdminLoginComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly ui = inject(UiService);

  readonly loading = signal(false);
  readonly error = signal('');

  email = '';
  password = '';

  ngOnInit(): void {
    if (this.auth.isAdmin()) {
      this.router.navigate(['/admin/orders']);
    }
  }

  fillDemoAdmin(): void {
    this.email = 'admin@cozastore.com';
    this.password = 'Admin@123';
    this.error.set('');
  }

  submit(): void {
    this.error.set('');
    const cleanEmail = this.email.trim();
    if (!cleanEmail || !this.password) {
      this.error.set('Please enter administrator email and password.');
      return;
    }

    this.loading.set(true);
    this.auth.adminLogin(cleanEmail, this.password).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.ui.showToast('Admin Authenticated', `Welcome, ${res.user.fullName}.`, 'success');
        this.router.navigate(['/admin/orders']);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(
          err?.error?.message || 'Access denied. Valid administrator credentials required.'
        );
      },
    });
  }
}
