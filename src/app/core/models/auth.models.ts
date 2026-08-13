export interface SessionInfo {
  sessionId: string;
  userId: number;
  role: 'ROLE_ADMIN' | 'ROLE_USER';
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  phone: string;
  city: string;
  region: string;
  password: string;
}

export interface User {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  region: string;
  password?: string;
  role?: 'ROLE_ADMIN' | 'ROLE_USER';
}

export interface TokenResponse {
  sessionId: string;
  accessToken: string;
  tokenType: string;
  user: User;
}

export interface FieldError {
  field: string;
  message: string;
}

export interface ErrorResponse {
  code: string;
  message: string;
  timestamp: string;
  errors?: FieldError[];
}

export interface HealthResponse {
  status: 'UP' | 'DOWN';
  timestamp: string;
}
