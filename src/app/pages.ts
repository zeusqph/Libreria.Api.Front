import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Api } from './api.service';

@Component({ standalone: true, imports: [FormsModule], template: `
<div class="card" style="max-width:380px;margin:40px auto">
  <h2>{{ reg ? 'Crear cuenta' : 'Iniciar sesión' }}</h2>
  @if (reg) { <input [(ngModel)]="f.name" placeholder="Nombre" /> }
  <input [(ngModel)]="f.email" placeholder="Correo" />
  <input [(ngModel)]="f.password" type="password" placeholder="Contraseña" />
  <button (click)="go()">{{ reg ? 'Registrarme' : 'Entrar' }}</button>
  <p class="err">{{ err }}</p>
  <a (click)="reg = !reg">{{ reg ? 'Ya tengo cuenta' : 'No tengo cuenta, registrarme' }}</a>
  
</div>` })
export class LoginPage {
  api = inject(Api); router = inject(Router);
  reg = false; err = ''; f: any = { name: '', email: '', password: '' };
  go() {
    this.api.auth(this.reg ? 'register' : 'login', this.f).subscribe({
      next: r => { this.api.session(r); this.router.navigate([r.role === 'Admin' ? '/admin' : '/tienda']); },
      error: e => this.err = e.error || 'Error de conexión' });
  }
}

@Component({ standalone: true, template: `
<h2>Catálogo</h2>
<div class="grid">
@for (b of books(); track b.id) {
  <div class="card">
    @if (b.imageUrl) { <img [src]="api.img(b.imageUrl)" /> }
    <h3>{{ b.title }}</h3><em>{{ b.author }}</em>
    <p>{{ b.description }}</p>
    <b>S/ {{ b.price.toFixed(2) }}</b> · Stock: {{ b.stock }}
    <button [disabled]="b.stock < 1" (click)="api.add(b)">{{ b.stock < 1 ? 'Agotado' : 'Agregar al carrito' }}</button>
  </div>
}
</div>` })
export class ShopPage implements OnInit {
  api = inject(Api); books = signal<any[]>([]);
  ngOnInit() { this.api.books().subscribe(b => this.books.set(b)); }
}

@Component({ standalone: true, template: `
<div class="card"><h2>Acerca de la tienda</h2>
<p>Somos una librería peruana apasionada por la lectura. Ofrecemos libros de todos los géneros al mejor precio, con envíos y pagos fáciles mediante Yape.</p>
<p>📍 Lima, Perú · ✉️ contacto&#64;libreria.com · 📱 999 999 999</p></div>` })
export class AboutPage {}

@Component({ standalone: true, template: `
<h2>Carrito</h2>
@for (i of api.cart(); track i.book.id) {
  <div class="card row">
    <span>{{ i.book.title }} — S/ {{ i.book.price.toFixed(2) }}</span>
    <span><button (click)="api.dec(i.book)">−</button> {{ i.qty }} <button (click)="api.add(i.book)">+</button></span>
    <b>S/ {{ (i.book.price * i.qty).toFixed(2) }}</b>
  </div>
} @empty { <p>Tu carrito está vacío.</p> }
@if (api.cart().length) {
  <h3>Total: S/ {{ api.total().toFixed(2) }}</h3>
  <div class="card" style="text-align:center">
    <h3>Pagar con Yape</h3>
    <img src="My-QR.jpeg" alt="QR Yape" style="width:220px" />
    <p>Escanea el QR y paga <b>S/ {{ api.total().toFixed(2) }}</b></p>
    <button (click)="pay()">Ya pagué, confirmar pedido</button>
    <p>{{ msg }}</p>
  </div>
}` })
export class CartPage {
  api = inject(Api); msg = '';
  pay() {
    this.api.checkout().subscribe({
      next: () => { this.api.cart.set([]); this.msg = '¡Gracias por tu compra!'; },
      error: e => this.msg = e.error || 'Error' });
  }
}

@Component({ standalone: true, imports: [FormsModule], template: `
<h2>Administrar libros</h2>
<div class="card">
  <h3>{{ id ? 'Editar libro' : 'Nuevo libro' }}</h3>
  <input [(ngModel)]="f.title" placeholder="Título" /><input [(ngModel)]="f.author" placeholder="Autor" />
  <textarea [(ngModel)]="f.description" placeholder="Descripción"></textarea>
  <input [(ngModel)]="f.price" type="number" placeholder="Precio" /><input [(ngModel)]="f.stock" type="number" placeholder="Stock" />
  <input type="file" accept="image/*" (change)="file = $any($event.target).files[0]" />
  <button (click)="save()">Guardar</button> @if (id) { <button (click)="reset()">Cancelar</button> }
</div>
<table><tr><th></th><th>Título</th><th>Autor</th><th>Precio</th><th>Stock</th><th></th></tr>
@for (b of books(); track b.id) {
  <tr><td>@if (b.imageUrl) { <img [src]="api.img(b.imageUrl)" width="40" /> }</td>
  <td>{{ b.title }}</td><td>{{ b.author }}</td><td>S/ {{ b.price }}</td><td>{{ b.stock }}</td>
  <td><button (click)="edit(b)">Editar</button> <button (click)="del(b.id)">Eliminar</button></td></tr>
}</table>` })
export class AdminPage implements OnInit {
  api = inject(Api); books = signal<any[]>([]); id: number | null = null; file?: File;
  f: any = { title: '', author: '', description: '', price: 0, stock: 0 };
  ngOnInit() { this.load(); }
  load() { this.api.books().subscribe(b => this.books.set(b)); }
  edit(b: any) { this.id = b.id; this.f = { ...b }; }
  reset() { this.id = null; this.file = undefined; this.f = { title: '', author: '', description: '', price: 0, stock: 0 }; }
  save() {
    const fd = new FormData();
    ['title', 'author', 'description', 'price', 'stock'].forEach(k => fd.append(k, this.f[k]));
    if (this.file) fd.append('image', this.file);
    this.api.save(this.id, fd).subscribe(() => { this.reset(); this.load(); });
  }
  del(id: number) { if (confirm('¿Eliminar libro?')) this.api.remove(id).subscribe(() => this.load()); }
}
