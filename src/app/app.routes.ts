import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { Api } from './api.service';
import { LoginPage, ShopPage, AboutPage, CartPage, AdminPage } from './pages';
const logged = () => !!inject(Api).user();
const admin = () => inject(Api).user()?.role === 'Admin';
export const routes: Routes = [
  { path: '', component: LoginPage },
  { path: 'tienda', component: ShopPage, canActivate: [logged] },
  { path: 'nosotros', component: AboutPage, canActivate: [logged] },
  { path: 'carrito', component: CartPage, canActivate: [logged] },
  { path: 'admin', component: AdminPage, canActivate: [admin] },
  { path: '**', redirectTo: '' }
];
