export type UserRole = "ADMIN" | "STAFF";

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface RegisterRequestBody {
  email: string;
  password: string;
  name: string;
  role?: UserRole;
}

export interface LoginRequestBody {
  email: string;
  password: string;
}

export interface AuthSuccessResponse {
  user: AuthenticatedUser;
  token: string;
}

export interface AuthErrorResponse {
  error: string;
}
