import { ApiMeta } from './meta-model';

// ============ REGISTER =========

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface RegisterResponse {
  data: string;
  meta: ApiMeta;
}

// ========= LOGIN ==========

export interface LoginResponse {
  data: {
    accessToken: string;
    refreshToken: string;
  };
  meta: ApiMeta;
}

// ======== VERIFY EMAIL ========

export interface VerifyEmailResponse {
  data: {
    accessToken: string;
    refreshToken: string;
  };
  meta: ApiMeta;
}

// ======= FORGET PASSWORD ==========

export interface ForgetPasswordResponse {
  data: string;
  meta: ApiMeta;
}

// =========== RESEND EMAIL ============

export interface ResendEmailResponse {
  data: number;
  meta: ApiMeta;
}


// ======= RESET PASSWORD =======

export interface ResetPasswordResponse {
  token: string,
  password: string
}