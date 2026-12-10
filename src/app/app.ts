import { Component, inject } from '@angular/core';
import { Router, RouterOutlet, RouterLink } from '@angular/router';
import { Api } from './api.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink],
  template: `
  <nav>
    <b>📚 Librería</b>
    @if (api.user(); as u) {
      @if (u.role === 'Admin') { <a routerLink="/admin">Libros</a> }
      @else {
        <a routerLink="/tienda">Catálogo</a>
        <a routerLink="/nosotros">Nosotros</a>
        <a routerLink="/carrito">Carrito ({{ api.cart().length }})</a>
      }
      <span style="margin-left:auto">{{ u.name }} ({{ u.role }}) <button (click)="out()">Salir</button></span>
    }
  </nav>
  <main><router-outlet /></main>`
})
export class App {
  api = inject(Api);
  router = inject(Router);
  out() { this.api.logout(); this.router.navigate(['/']); }
}