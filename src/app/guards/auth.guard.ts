import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { UiService } from '../services/ui.service';

export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const ui = inject(UiService);

  if (auth.isAuthenticated()) {
    return true;
  }

  ui.showToast('Login Required', 'Please sign in to access this page.', 'warning');
  return router.createUrlTree(['/login'], {
    queryParams: { returnUrl: state.url },
  });
};

export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const ui = inject(UiService);

  if (auth.isAdmin()) {
    return true;
  }

  if (auth.isAuthenticated()) {
    ui.showToast(
      'Access Denied',
      'Administrator privileges are required to view all orders.',
      'warning'
    );
    return router.createUrlTree(['/admin/login']);
  }

  ui.showToast('Admin Login Required', 'Please sign in with an administrator account.', 'warning');
  return router.createUrlTree(['/admin/login']);
};
