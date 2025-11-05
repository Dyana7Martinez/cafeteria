import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthDemoService } from '../../../services/auth-demo.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './user-management.component.html',
  styleUrls: ['./user-management.component.scss']
})
export class UserManagementComponent {
  userForm: FormGroup;
  users: any[] = [];

  constructor(
    private fb: FormBuilder,
    private authService: AuthDemoService
  ) {
    this.userForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      name: ['', [Validators.required]],
      role: ['user', [Validators.required]]
    });

    this.loadUsers();
  }

  loadUsers() {
    this.users = this.authService.getUsers();
  }

  async addUser() {
    if (this.userForm.valid) {
      const userData = this.userForm.value;
      
      const success = this.authService.addUser(userData);
      
      if (success) {
        await Swal.fire({
          icon: 'success',
          title: 'Usuario agregado',
          text: `Usuario ${userData.name} creado exitosamente`,
          confirmButtonColor: '#6f4e37'
        });
        
        this.userForm.reset();
        this.userForm.patchValue({ role: 'user' });
        this.loadUsers();
      } else {
        await Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'El email ya existe',
          confirmButtonColor: '#6f4e37'
        });
      }
    }
  }

  async deleteUser(email: string) {
    const result = await Swal.fire({
      title: '¿Estás seguro?',
      text: 'Esta acción no se puede deshacer',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#6f4e37',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      this.authService.deleteUser(email);
      this.loadUsers();
      
      await Swal.fire({
        icon: 'success',
        title: 'Usuario eliminado',
        text: 'El usuario ha sido eliminado exitosamente',
        confirmButtonColor: '#6f4e37'
      });
    }
  }

  getRoleLabel(role: string): string {
    const roles: { [key: string]: string } = {
      'admin': 'Administrador',
      'manager': 'Gerente',
      'cashier': 'Cajero',
      'barista': 'Barista',
      'supervisor': 'Supervisor',
      'user': 'Usuario'
    };
    return roles[role] || role;
  }
}