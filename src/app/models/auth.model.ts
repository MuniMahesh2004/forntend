// Authentication Request/Response Models
export interface LoginRequest {
  emailId: string;
  password: string;
}

export interface RegisterRequest {
  firstName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data?: {
    token: string;
    user: {
      id: string;
      email: string;
      firstName: string;
      username: string;
    };
    expiresIn: number; // in seconds
  };
  errors?: string[];
}

export interface ResetPasswordRequest {
  email: string;
}

export interface ConfirmResetRequest {
  token: string;
  password: string;
  confirmPassword: string;
}

export interface CurrentUser {
  id: string;
  email: string;
  firstName: string;
  username: string;
  displayName?: string;
  profilePicture?: string;
}

export interface AuthToken {
  token: string;
  expiresAt: number;
}
