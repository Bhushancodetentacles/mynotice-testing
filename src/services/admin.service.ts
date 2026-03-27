import { api } from './api';

// Dashboard Stats
export const getDashboardStats = async () => {
  const response = await api.get('/admin/dashboard/stats');
  return response.data;
};

export const getRecentOrders = async () => {
  const response = await api.get('/admin/dashboard/recent-orders');
  return response.data;
};

// Users
export const getExpiringUsersCount = async () => {
  const response = await api.get('/admin/users/expiring');
  return response.data;
};

export const getUsers = async (params: { page?: number; limit?: number; search?: string; status?: string; expiryFilter?: string } = {}) => {
  // Build query string
  const queryParams = new URLSearchParams();
  if (params.page) queryParams.append('page', params.page.toString());
  if (params.limit) queryParams.append('limit', params.limit.toString());
  if (params.search) queryParams.append('search', params.search);
  if (params.status) queryParams.append('status', params.status);
  
  const queryString = queryParams.toString();
  const endpoint = queryString ? `/admin/users?${queryString}` : '/admin/users';
  
  const response = await api.get(endpoint);
  return response.data;
};

export const getUserById = async (id: string) => {
  const response = await api.get(`/admin/users/${id}`);
  return response.data;
};

export const updateUserStatus = async (id: string, status: string) => {
  const response = await api.patch(`/admin/users/${id}/status`, { status });
  return response.data;
};

export const deleteUser = async (id: string) => {
  const response = await api.delete(`/admin/users/${id}`);
  return response.data;
};

// Orders
export const getOrderStats = async () => {
  const response = await api.get('/admin/orders/stats');
  return response.data;
};

export const getOrders = async (params: { page?: number; limit?: number; search?: string; status?: string } = {}) => {
  // Build query string
  const queryParams = new URLSearchParams();
  if (params.page) queryParams.append('page', params.page.toString());
  if (params.limit) queryParams.append('limit', params.limit.toString());
  if (params.search) queryParams.append('search', params.search);
  if (params.status) queryParams.append('status', params.status);
  
  const queryString = queryParams.toString();
  const endpoint = queryString ? `/admin/orders?${queryString}` : '/admin/orders';
  
  const response = await api.get(endpoint);
  return response.data;
};

export const getOrderById = async (id: string) => {
  const response = await api.get(`/admin/orders/${id}`);
  return response.data;
};

export const updateOrderStatus = async (id: string, status: string) => {
  const response = await api.patch(`/admin/orders/${id}/status`, { status });
  return response.data;
};
