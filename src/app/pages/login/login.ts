import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { UiService } from '../../services/ui.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
})
export class LoginComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly ui = inject(UiService);

  readonly mode = signal<'login' | 'register'>('login');
  readonly loading = signal(false);
  readonly error = signal('');
  readonly returnUrl = signal('/');

  fullName = '';
  email = '';
  password = '';
  confirmPassword = '';

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      const target = params.get('returnUrl');
      if (target && target.startsWith('/')) {
        this.returnUrl.set(target);
      }
      if (params.get('mode') === 'register') {
        this.mode.set('register');
      }
    });

    if (this.auth.isAuthenticated()) {
      this.router.navigateByUrl(this.returnUrl());
    }
  }

  switchMode(mode: 'login' | 'register'): void {
    this.mode.set(mode);
    this.error.set('');
  }

  fillDemoCustomer(): void {
    this.mode.set('login');
    this.email = 'customer@cozastore.com';
    this.password = 'Customer@123';
    this.error.set('');
  }

  submit(): void {
    this.error.set('');
    const cleanEmail = this.email.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(cleanEmail)) {
      this.error.set('Please enter a valid email address.');
      return;
    }

    if (this.mode() === 'login') {
      if (!this.password) {
        this.error.set('Please enter your password.');
        return;
      }
      this.loading.set(true);
      this.auth.login(cleanEmail, this.password).subscribe({
        next: (res) => {
          this.loading.set(false);
          this.ui.showToast('Welcome Back', `Signed in as ${res.user.fullName}.`, 'success');
          if (res.user.role === 'admin' && this.returnUrl() === '/') {
            this.router.navigate(['/admin/orders']);
          } else {
            this.router.navigateByUrl(this.returnUrl());
          }
        },
        error: (err) => {
          this.loading.set(false);
          this.error.set(err?.error?.message || 'Unable to sign in. Please check your credentials.');
        },
      });
    } else {
      if (this.fullName.trim().length < 2) {
        this.error.set('Please enter your full name.');
        return;
      }
      if (this.password.length < 6) {
        this.error.set('Password must be at least 6 characters.');
        return;
      }
      if (this.password !== this.confirmPassword) {
        this.error.set('Passwords do not match.');
        return;
      }
      this.loading.set(true);
      this.auth.register(this.fullName.trim(), cleanEmail, this.password).subscribe({
        next: (res) => {
          this.loading.set(false);
          this.ui.showToast(
            'Account Created',
            `Welcome to Coza Store, ${res.user.fullName}!`,
            'success'
          );
          this.router.navigateByUrl(this.returnUrl());
        },
        error: (err) => {
          this.loading.set(false);
          this.error.set(err?.error?.message || 'Could not create account. Please try again.');
        },
      });
    }
  }
}
