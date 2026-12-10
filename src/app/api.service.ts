import { Injectable, signal, computed } from '@angular/core';
import { HttpClient, HttpInterceptorFn } from '@angular/common/http';
export const API = 'http://milibreria-api.runasp.net/';
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const t = localStorage.getItem('token');
  return next(t ? req.clone({ setHeaders: { Authorization: `Bearer ${t}` } }) : req);
};
@Injectable({ providedIn: 'root' })
export class Api {
  user = signal<any>(JSON.parse(localStorage.getItem('user') || 'null'));
  cart = signal<{ book: any; qty: number }[]>([]);
  total = computed(() => this.cart().reduce((s, i) => s + i.book.price * i.qty, 0));
  constructor(private http: HttpClient) {}
  auth(path: string, body: any) { return this.http.post<any>(`${API}/api/auth/${path}`, body); }
  session(r: any) { localStorage.setItem('token', r.token); localStorage.setItem('user', JSON.stringify(r)); this.user.set(r); }
  logout() { localStorage.clear(); this.user.set(null); this.cart.set([]); }
  books() { return this.http.get<any[]>(`${API}/api/books`); }
  save(id: number | null, fd: FormData) { return id ? this.http.put(`${API}/api/books/${id}`, fd) : this.http.post(`${API}/api/books`, fd); }
  remove(id: number) { return this.http.delete(`${API}/api/books/${id}`); }
  checkout() { return this.http.post(`${API}/api/checkout`, this.cart().map(i => ({ id: i.book.id, qty: i.qty }))); }
  img(u?: string) { return !u ? '' : u.startsWith('http') ? u : API + u; }
  add(book: any) {
    const c = this.cart(); const i = c.find(x => x.book.id === book.id);
    if (i) { if (i.qty < book.stock) i.qty++; } else if (book.stock > 0) c.push({ book, qty: 1 });
    this.cart.set([...c]);
  }
  dec(book: any) { this.cart.set(this.cart().map(i => i.book.id === book.id ? { ...i, qty: i.qty - 1 } : i).filter(i => i.qty > 0)); }
}
