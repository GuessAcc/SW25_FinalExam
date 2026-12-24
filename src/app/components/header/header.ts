import { Component, HostListener, Input, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { WishlistService } from '../../services/wishlist.service';
import { UiService } from '../../services/ui.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './header.html',
})
export class HeaderComponent {
  @Input() transparentOnTop = false;
  @Input() showSidebarIcon = false;

  readonly cart = inject(CartService);
  readonly wishlist = inject(WishlistService);
  readonly ui = inject(UiService);
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly isFixed = signal(false);
  readonly isHomeSubOpen = signal(false);
  readonly topBarOffset = signal(40);

  @HostListener('window:scroll')
  onScroll(): void {
    const scrollY = window.scrollY || 0;
    const threshold = 40;
    if (scrollY > threshold) {
      this.isFixed.set(true);
      this.topBarOffset.set(0);
    } else {
      this.isFixed.set(false);
      this.topBarOffset.set(Math.max(0, threshold - scrollY));
    }
  }

  @HostListener('window:resize')
  onResize(): void {
    if (window.innerWidth >= 992) {
      this.ui.closeMobileMenu();
      this.isHomeSubOpen.set(false);
    }
  }

  toggleHomeSub(): void {
    this.isHomeSubOpen.update((v) => !v);
  }

  navigateAndClose(path: string): void {
    this.ui.closeMobileMenu();
    this.isHomeSubOpen.set(false);
    this.router.navigateByUrl(path);
  }

  logout(): void {
    const wasAdmin = this.auth.isAdmin();
    this.auth.logout();
    this.ui.closeMobileMenu();
    this.ui.showToast('Signed Out', 'You have been logged out.', 'info');
    this.router.navigateByUrl(wasAdmin ? '/admin/login' : '/');
  }
}
