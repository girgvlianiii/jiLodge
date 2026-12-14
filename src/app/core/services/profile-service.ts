import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  UserResponse,
  EditUserRequest,
  EditUserResponse,
  ChangePasswordRequest,
  ChangePasswordResponse,
  DeleteUserResponse,
} from '../models/user-models';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { TokenService } from './token-service';

@Injectable({
  providedIn: 'root',
})
export class UsersService {
  private http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;
  private tokenService = inject(TokenService);

  getUser(): Observable<UserResponse> {
    return this.http.get<UserResponse>(`${this.apiUrl}/api/users/me`, {
      headers: {
        accept: 'text/plain',
        Authorization: `Bearer ${this.tokenService.getAccessToken()}`,
      },
    });
  }

  editUser(user: EditUserRequest): Observable<EditUserResponse> {
    return this.http.put<EditUserResponse>(`${this.apiUrl}/api/users`, user, {
      headers: {
        accept: '*/*',
        Authorization: `Bearer ${this.tokenService.getAccessToken()}`,
        'Content-Type': 'application/json',
      },
    });
  }

  changePassword(password: ChangePasswordRequest): Observable<ChangePasswordResponse> {
    return this.http.put<ChangePasswordResponse>(
      `${this.apiUrl}/api/users/change-password`,
      password,
      {
        headers: {
          accept: '*/*',
          Authorization: `Bearer ${this.tokenService.getAccessToken()}`,
          'Content-Type': 'application/json',
        },
      },
    );
  }

  deleteUser(): Observable<DeleteUserResponse> {
    return this.http.delete<DeleteUserResponse>(`${this.apiUrl}/api/users/delete-profile`, {
      headers: {
        accept: '*/*',
        Authorization: `Bearer ${this.tokenService.getAccessToken()}`,
      },
    });
  }
}
