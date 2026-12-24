import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home';
import { Home2Component } from './pages/home2/home2';
import { Home3Component } from './pages/home3/home3';
import { ShopComponent } from './pages/shop/shop';
import { ProductDetailComponent } from './pages/product-detail/product-detail';
import { ShoppingCartComponent } from './pages/shopping-cart/shopping-cart';
import { BlogComponent } from './pages/blog/blog';
import { BlogDetailComponent } from './pages/blog-detail/blog-detail';
import { AboutComponent } from './pages/about/about';
import { ContactComponent } from './pages/contact/contact';
import { WishlistComponent } from './pages/wishlist/wishlist';
import { LoginComponent } from './pages/login/login';
import { AdminLoginComponent } from './pages/admin-login/admin-login';
import { MyOrdersComponent } from './pages/my-orders/my-orders';
import { AdminOrdersComponent } from './pages/admin-orders/admin-orders';
import { adminGuard, authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'Coza Store — Home' },
  { path: 'home-02', component: Home2Component, title: 'Coza Store — Home 2' },
  { path: 'home-03', component: Home3Component, title: 'Coza Store — Home 3' },
  { path: 'product', component: ShopComponent, title: 'Coza Store — Shop' },
  { path: 'product/:id', component: ProductDetailComponent, title: 'Coza Store — Product Detail' },
  { path: 'shopping-cart', component: ShoppingCartComponent, title: 'Coza Store — Shopping Cart' },
  { path: 'shoping-cart', redirectTo: 'shopping-cart', pathMatch: 'full' },
  { path: 'wishlist', component: WishlistComponent, title: 'Coza Store — Wishlist' },
  { path: 'blog', component: BlogComponent, title: 'Coza Store — Blog' },
  { path: 'blog/:id', component: BlogDetailComponent, title: 'Coza Store — Blog Detail' },
  { path: 'about', component: AboutComponent, title: 'Coza Store — About' },
  { path: 'contact', component: ContactComponent, title: 'Coza Store — Contact' },
  { path: 'login', component: LoginComponent, title: 'Coza Store — Customer Login' },
  { path: 'my-orders', component: MyOrdersComponent, canActivate: [authGuard], title: 'Coza Store — My Orders' },
  { path: 'admin/login', component: AdminLoginComponent, title: 'Coza Store — Admin Login' },
  { path: 'admin/orders', component: AdminOrdersComponent, canActivate: [adminGuard], title: 'Coza Store — Admin Orders' },
  { path: '**', redirectTo: '' },
];
