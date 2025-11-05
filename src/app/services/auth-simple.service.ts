import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import { BehaviorSubject } from 'rxjs';
import Swal from 'sweetalert2';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthSimpleService {
  private app = initializeApp(environment.firebase);
  private auth = getAuth(this.app);
  private currentUserSubject = new BehaviorSubject<any>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private router: Router) {
    // Escuchar cambios en el estado de autenticación
    onAuthStateChanged(this.auth, (user) => {
      this.currentUserSubject.next(user);
      console.log('Estado de autenticación cambió:', user);
    });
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

      console.log('Intentando iniciar sesión con:', email);
      console.log('Firebase config:', environment.firebase);
      
      // Intentar iniciar sesión
      const userCredential = await signInWithEmailAndPassword(this.auth, email, password);
      
      console.log('Login exitoso:', userCredential.user);
      
      if (userCredential.user) {
        await Swal.fire({
          icon: 'success',
          title: '¡Bienvenido!',
          text: 'Datos guardados con éxito',
          confirmButtonColor: '#6f4e37',
          timer: 2000,
          showConfirmButton: false
        });
        
        // Redirigir a la página de admin/default
        this.router.navigate(['/admin/default']);
        return true;
      }
      
      return false;
    } catch (error: any) {
      console.error('Error completo de Firebase:', error);
      
      let errorMessage = 'Error al iniciar sesión';
      
      switch (error.code) {
        case 'auth/user-not-found':
          errorMessage = 'Usuario no encontrado. ¿Has creado la cuenta en Firebase?';
          break;
        case 'auth/wrong-password':
          errorMessage = 'Contraseña incorrecta.';
          break;
        case 'auth/invalid-email':
          errorMessage = 'Email inválido.';
          break;
        case 'auth/user-disabled':
          errorMessage = 'Usuario deshabilitado.';
          break;
        case 'auth/too-many-requests':
          errorMessage = 'Demasiados intentos. Intenta más tarde.';
          break;
        case 'auth/invalid-credential':
          errorMessage = 'Email o contraseña incorrectos. Verifica que el usuario exista en Firebase.';
          break;
        case 'auth/network-request-failed':
          errorMessage = 'Error de conexión. Verifica tu internet.';
          break;
        case 'auth/configuration-not-found':
          errorMessage = 'Error de configuración de Firebase.';
          break;
        default:
          errorMessage = `Error: ${error.message}`;
      }

      await Swal.fire({
        icon: 'error',
        title: 'Error de autenticación',
        text: errorMessage,
        confirmButtonColor: '#6f4e37'
      });
      
      return false;
    }
  }

  async logout(): Promise<void> {
    try {
      await signOut(this.auth);
      this.router.navigate(['/']);
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  }

  isAuthenticated(): boolean {
    return this.currentUserSubject.value !== null;
  }

  getCurrentUser(): any {
    return this.currentUserSubject.value;
  }
}