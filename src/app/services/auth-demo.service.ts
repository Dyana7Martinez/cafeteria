import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class AuthDemoService {
  private currentUserSubject = new BehaviorSubject<any>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  // Usuarios demo
  private demoUsers = [
    { email: 'admin@beanflow.com', password: '123456', name: 'Administrador Principal', role: 'admin' },
    { email: 'gerente@beanflow.com', password: 'gerente123', name: 'Gerente General', role: 'manager' },
    { email: 'cajero@beanflow.com', password: 'cajero123', name: 'Cajero', role: 'cashier' },
    { email: 'barista@beanflow.com', password: 'barista123', name: 'Barista Experto', role: 'barista' },
    { email: 'supervisor@beanflow.com', password: 'super123', name: 'Supervisor de Turno', role: 'supervisor' },
    { email: 'usuario@beanflow.com', password: 'password', name: 'Usuario Demo', role: 'user' },
    { email: 'test@beanflow.com', password: 'test123', name: 'Usuario de Prueba', role: 'user' }
  ];

  constructor(private router: Router) {
    // Verificar si hay una sesión guardada
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      this.currentUserSubject.next(JSON.parse(savedUser));
    }
  }

  async login(email: string, password: string): Promise<boolean> {
    try {
      // Validar campos obligatorios
      if (!email || !password) {
        await Swal.fire({
          icon: 'warning',
          title: 'Campos requeridos',
          text: 'Por favor, completa todos los campos',
          confirmButtonColor: '#6f4e37'
        });
        return false;
      }

      // Validar formato de email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        await Swal.fire({
          icon: 'error',
          title: 'Email inválido',
          text: 'Por favor, ingresa un email válido',
          confirmButtonColor: '#6f4e37'
        });
        return false;
      }

      // Simular delay de red
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Buscar usuario en la lista demo
      const user = this.demoUsers.find(u => u.email === email && u.password === password);
      
      if (user) {
        // Login exitoso
        const userSession = {
          email: user.email,
          name: user.name,
          uid: 'demo-' + Date.now()
        };
        
        this.currentUserSubject.next(userSession);
        localStorage.setItem('currentUser', JSON.stringify(userSession));
        
        await Swal.fire({
          icon: 'success',
          title: `¡Bienvenido ${user.name}!`,
          text: `Iniciando sesión como ${user.role}`,
          confirmButtonColor: '#6f4e37',
          timer: 2500,
          showConfirmButton: false
        });
        
        // Redirigir a la página de admin/default
        this.router.navigate(['/admin/default']);
        return true;
      } else {
        // Credenciales incorrectas
        await Swal.fire({
          icon: 'error',
          title: 'Credenciales incorrectas',
          text: 'Email o contraseña incorrectos.',
          confirmButtonColor: '#6f4e37'
        });
        return false;
      }
    } catch (error) {
      await Swal.fire({
        icon: 'error',
        title: 'Error de conexión',
        text: 'Hubo un problema al iniciar sesión',
        confirmButtonColor: '#6f4e37'
      });
      return false;
    }
  }

  async logout(): Promise<void> {
    this.currentUserSubject.next(null);
    localStorage.removeItem('currentUser');
    this.router.navigate(['/']);
  }

  isAuthenticated(): boolean {
    return this.currentUserSubject.value !== null;
  }

  getCurrentUser(): any {
    return this.currentUserSubject.value;
  }

  // Métodos para gestión de usuarios
  getUsers(): any[] {
    return [...this.demoUsers]; // Retorna una copia
  }

  addUser(userData: { email: string, password: string, name: string, role: string }): boolean {
    // Verificar si el email ya existe
    const existingUser = this.demoUsers.find(user => user.email === userData.email);
    if (existingUser) {
      return false;
    }

    // Agregar el nuevo usuario
    this.demoUsers.push(userData);
    return true;
  }

  deleteUser(email: string): boolean {
    // No permitir eliminar el admin principal
    if (email === 'admin@beanflow.com') {
      return false;
    }

    const index = this.demoUsers.findIndex(user => user.email === email);
    if (index > -1) {
      this.demoUsers.splice(index, 1);
      return true;
    }
    return false;
  }
}