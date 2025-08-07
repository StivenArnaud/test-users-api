export interface User {
  id: number;
  nom: string;
  email: string;
  role: 'admin' | 'user';
  actif: boolean;
  dateCreation: string;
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

export interface LoginResponse {
  message: string;
  token: string;
  user: User;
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

export interface ApiError {
  error: string;
  details?: string[];
}

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;
}

