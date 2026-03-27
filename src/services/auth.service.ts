import { api, setToken, removeToken } from './api';

export interface User {
  _id: string;
  fullName: string;
  email: string;
  mobile: string;
  pan: string;
  gstin?: string;
  role: 'user' | 'admin';
  isSubscribed: boolean;
  subscriptionPlan?: string;
  subscriptionExpiry?: string;
  createdAt: string;
}

export interface RegisterData {
  fullName: string;
  email: string;
  mobile: string;
  pan: string;
  gstin?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

// Register new user or login existing user
export const register = async (data: RegisterData): Promise<AuthResponse & { isExistingUser?: boolean; message?: string }> => {
  const response = await api.post<AuthResponse & { isExistingUser?: boolean; message?: string }>('/auth/register', data);
  if (response.data && response.data.token) {
    setToken(response.data.token);
  }
  return response.data;
};

// Login user
export const login = async (data: LoginData): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>('/auth/login', data);
  if (response.data && response.data.token) {
    setToken(response.data.token);
  }
  return response.data;
};

// Get current user
export const getCurrentUser = async (): Promise<User> => {
  const response = await api.get<{ user: User }>('/auth/me');
  return response.data.user;
};

// Update profile
export const updateProfile = async (data: Partial<User>): Promise<User> => {
  const response = await api.patch<{ user: User }>('/auth/me', data);
  return response.data.user;
};

// Change password
export const changePassword = async (currentPassword: string, newPassword: string): Promise<void> => {
  await api.post('/auth/change-password', { currentPassword, newPassword });
};

// Logout
export const logout = (): void => {
  removeToken();
  window.location.href = '/';
};

// Check if user is admin
export const isAdmin = (user: User | null): boolean => {
  return user?.role === 'admin';
};

// Save user to localStorage for persistence
export const saveUser = (user: User) => {
  localStorage.setItem('user', JSON.stringify(user));
};

// Get user from localStorage
export const getStoredUser = (): User | null => {
  const userStr = localStorage.getItem('user');
  if (userStr) {
    return JSON.parse(userStr);
  }
  return null;
};

// Remove user from localStorage
export const removeStoredUser = () => {
  localStorage.removeItem('user');
};
