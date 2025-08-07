export interface User {
  id: number;
  nom: string;
  email: string;
  password: string;
  role: 'admin' | 'user';
  actif: boolean;
  dateCreation: Date;
}

export interface UserCreateRequest {
  nom: string;
  email: string;
  password: string;
  role?: 'admin' | 'user';
  actif?: boolean;
}

export interface UserUpdateRequest {
  nom?: string;
  email?: string;
  password?: string;
  role?: 'admin' | 'user';
  actif?: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface JWTPayload {
  userId: number;
  email: string;
  role: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface QueryParams {
  page?: string;
  limit?: string;
  search?: string;
  nom?: string;
  email?: string;
}