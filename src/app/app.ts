import { Component, computed, inject } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { HeaderComponent } from './components/header/header';
import { FooterComponent } from './components/footer/footer';
import { CartDrawerComponent } from './components/cart-drawer/cart-drawer';
import { SearchModalComponent } from './components/search-modal/search-modal';
import { QuickViewModalComponent } from './components/quick-view-modal/quick-view-modal';
import { SidebarDrawerComponent } from './components/sidebar-drawer/sidebar-drawer';
import { ToastComponent } from './components/toast/toast';
import { BackToTopComponent } from './components/back-to-top/back-to-top';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    HeaderComponent,
    FooterComponent,
    CartDrawerComponent,
    SearchModalComponent,
    QuickViewModalComponent,
    SidebarDrawerComponent,
    ToastComponent,
    BackToTopComponent,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly router = inject(Router);

  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects)
    ),
    { initialValue: this.router.url }
  );

  readonly isHomeRoute = computed(() => {
    const path = this.currentUrl().split('?')[0];
    return path === '/' || path === '/home-02' || path === '/home-03';
  });

  readonly showSidebarIcon = computed(() => {
    const path = this.currentUrl().split('?')[0];
    return path === '/home-02' || path === '/home-03';
  });
}
