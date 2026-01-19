import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl, ValidationErrors, FormGroup } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from 'src/app/core/services/auth.service';
import { NotificationService } from 'src/app/core/services/notification.service';
import { Subject, takeUntil } from 'rxjs';
import { ILogin } from 'src/app/shared/interfaces/auth.interface';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule, 
    ReactiveFormsModule, 
    RouterModule,
    MatCardModule, 
    MatFormFieldModule, 
    MatInputModule, 
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './register.html',
  styleUrls: ['./register.scss'] 
})
export class Register implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private readonly $unsubscribe = new Subject<void>();

  hide = true;
  registerForm!: FormGroup;
  authService = inject(AuthService);
  toast = inject(NotificationService);

  ngOnInit(): void {
    this.registerForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');
    return password && confirmPassword && password.value === confirmPassword.value 
      ? null : { passwordMismatch: true };
  }

  onRegister() {
    if (this.registerForm.valid) {
      const payload: ILogin = {
        email: this.registerForm.getRawValue().email,
        password: this.registerForm.getRawValue().password
      }
      this.authService.register(payload)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (_) => {
          this.router.navigate(['/login']);
        },
        error: err => {
          this.toast.showError(err.error.message)
          console.error(err)
        }
      })
    }
  }

  ngOnDestroy(): void {
    this.$unsubscribe.next();
    this.$unsubscribe.complete();
  }
}