import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment.development';
import {
  ForgetPasswordResponse,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  ResendEmailResponse,
  ResetPasswordResponse,
  VerifyEmailResponse,
} from '../models/auth-models';
import { Observable } from 'rxjs';
import { TokenService } from './token-service';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  private tokenService = inject(TokenService);
  private router = inject(Router);

  private readonly apiUrl = environment.apiUrl;

  registerUser(data: RegisterRequest): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(`${this.apiUrl}/api/auth/register`, data, {
      headers: {
        accept: '*/*',
        'Content-Type': 'application/json',
      },
    });
  }

  verifyEmail(email: string, code: string): Observable<VerifyEmailResponse> {
    return this.http.put<VerifyEmailResponse>(
      `${this.apiUrl}/api/auth/verify-email`,
      {
        email,
        code,
      },
      {
        headers: {
          accept: '*/*',
          'Content-Type': 'application/json',
        },
      },
    );
  }

  loginUser(email: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(
      `${this.apiUrl}/api/auth/login`,
      {
        email,
        password,
      },
      {
        headers: {
          accept: '*/*',
          'Content-Type': 'application/json',
        },
      },
    );
  }

  forgetPassword(email: string): Observable<ForgetPasswordResponse> {
    return this.http.post<ForgetPasswordResponse>(
      `${this.apiUrl}/api/auth/forget-password/${email}`,
      null,
      {
        headers: {
          accept: '*/*',
        },
      },
    );
  }

  resetPassword(token: string, password: string): Observable<ResetPasswordResponse> {
    return this.http.put<ResetPasswordResponse>(
      `${this.apiUrl}/api/auth/reset-password`,
      {
        token,
        password,
      },
      {
        headers: {
          accept: '*/*',
          'Content-Type': 'application/json',
        },
      },
    );
  }

  resendEmailVerification(email: string): Observable<ResendEmailResponse> {
    return this.http.post<ResendEmailResponse>(
      `${this.apiUrl}/api/auth/resend-email-verification/${encodeURIComponent(email)}`,
      null,
      {
        headers: {
          accept: '*/*',
          'Content-Type': 'application/json',
        },
      },
    );
  }

  logout(): void {
    this.tokenService.removeTokens();
    this.router.navigate(['/auth/login']);
  }
}
