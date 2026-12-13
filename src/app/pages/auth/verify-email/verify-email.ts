
import { Component, inject, signal } from '@angular/core';
import {
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth-service';
import { TokenService } from '../../../core/services/token-service';

@Component({
  selector: 'app-verify-email',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './verify-email.html',
  styleUrl: './verify-email.scss',
})
export class VerifyEmail {
  private fb = inject(NonNullableFormBuilder);
  private authService = inject(AuthService);
  private tokenService = inject(TokenService);
  private router = inject(Router);

  isLoading = signal(false);
  errorMessage = signal('');
  successMessage = signal('');
  isResending = signal(false);

  private email = this.router.getCurrentNavigation()?.extras.state?.['email']
    ?? history.state?.email
    ?? '';

  verifyForm = this.fb.group({
    email: [
      this.email,
      [Validators.required, Validators.email],
    ],
    code: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
  });

  onSubmit(): void {
    if (this.verifyForm.invalid || this.isLoading()) {
      this.verifyForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    const { email, code } = this.verifyForm.getRawValue();

    this.authService.verifyEmail(email, code).subscribe({
      next: (response) => {
        this.isLoading.set(false);

        this.tokenService.setTokens(
          response.data.accessToken,
          response.data.refreshToken
        );

        this.successMessage.set(
          'Your email has been verified successfully!'
        );

        this.router.navigate(['/profile']);
      },
      error: (error) => {
        this.isLoading.set(false);
        this.errorMessage.set(
          error.error?.message || 'Verification failed. Please try again.'
        );
      },
    });
  }

  resendCode(): void {
    const email = this.verifyForm.controls.email.value.trim();

    if (!this.verifyForm.controls.email.valid || this.isResending()) {
      this.verifyForm.controls.email.markAsTouched();
      return;
    }

    this.isResending.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    this.authService.resendEmailVerification(email).subscribe({
      next: () => {
        this.isResending.set(false);
        this.successMessage.set('A new verification code has been sent to your email!');
      },
      error: (error) => {
        this.isResending.set(false);
        this.errorMessage.set(
          error.error?.message || 'Could not resend the verification code. Please try again.'
        );
      },
    });
  }
}
