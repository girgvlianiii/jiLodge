import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class TokenService {
  private readonly ACCESS_TOKEN_KEY = 'accessToken';
  private readonly REFRESH_TOKEN_KEY = 'refreshToken';

  private accessToken = signal<string | null>(
    localStorage.getItem(this.ACCESS_TOKEN_KEY)
  );

  private refreshToken = signal<string | null>(
    localStorage.getItem(this.REFRESH_TOKEN_KEY)
  );

  // Read-only signals
  accessToken$ = this.accessToken.asReadonly();
  refreshToken$ = this.refreshToken.asReadonly();

  isAuthenticated = () => !!this.accessToken();

  setTokens(accessToken: string, refreshToken: string): void {
    localStorage.setItem(this.ACCESS_TOKEN_KEY, accessToken);
    localStorage.setItem(this.REFRESH_TOKEN_KEY, refreshToken);

    this.accessToken.set(accessToken);
    this.refreshToken.set(refreshToken);
  }

  getAccessToken(): string | null {
    return this.accessToken();
  }

  getRefreshToken(): string | null {
    return this.refreshToken();
  }

  removeTokens(): void {
    localStorage.removeItem(this.ACCESS_TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_TOKEN_KEY);

    this.accessToken.set(null);
    this.refreshToken.set(null);
  }
  
}