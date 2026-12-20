import { ApiMeta } from './meta-model';

export interface User {
  id: number;
  email: string;
  lastName: string;
  firstName: string;
  details: {
    phoneNumber: string;
    address: string;
    dob: string;
    pictureUrl: string;
  };
}

export interface UserResponse {
  data: User;
  meta: ApiMeta;
}

export interface EditUserRequest {
  firstName?: string;
  lastName?: string;
  email?: string;
  phoneNumber?: string;
  address?: string;
  pictureUrl?: string;
  dateOfBirth?: string;
}
export interface EditUserResponse {
  data: number;
  meta: ApiMeta;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface ChangePasswordResponse {
  data: number;
  meta: ApiMeta;
}

export interface DeleteUserResponse {
  data: number;
  meta: ApiMeta;
}
