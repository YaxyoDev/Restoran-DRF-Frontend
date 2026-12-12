import { apiRequest } from './client';

export const authApi = {
  login: (credentials) =>
    apiRequest('/api/login/', { method: 'POST', auth: false, body: credentials }),
  register: (payload) =>
    apiRequest('/api/register/', { method: 'POST', auth: false, body: payload }),
  verifyOtp: (payload) =>
    apiRequest('/api/verify/', { method: 'POST', auth: false, body: payload }),
  refresh: (refresh) =>
    apiRequest('/api/refresh/', { method: 'POST', auth: false, body: { refresh } }),
  getMe: () => apiRequest('/api/me/'),
  updateMe: (payload) => apiRequest('/api/me/', { method: 'PATCH', body: payload }),
};

export const menuApi = {
  getCategories: (page = 1) => apiRequest(`/api/category/?page=${page}`),
  getDishes: (page = 1) => apiRequest(`/api/dishes/?page=${page}`),
};

export const ordersApi = {
  list: (page = 1) => apiRequest(`/api/orders/?page=${page}`),
  create: (payload) => apiRequest('/api/orders/', { method: 'POST', body: payload }),
  retrieve: (id) => apiRequest(`/api/orders/${id}/`),
  pay: (id) => apiRequest(`/api/orders/${id}/pay/`, { method: 'POST' }),
  cancel: (id) => apiRequest(`/api/orders/${id}/cancel/`, { method: 'POST' }),
};

export const cardsApi = {
  list: (page = 1) => apiRequest(`/api/cards/?page=${page}`),
  create: (payload) => apiRequest('/api/cards/', { method: 'POST', body: payload }),
  topup: (id, payload) =>
    apiRequest(`/api/cards/${id}/topup/`, {
      method: 'POST',
      ...(payload ? { body: payload } : {}),
    }),
};

export const adminApi = {
  listCategories: (page = 1) => apiRequest(`/api/admin/categorys/?page=${page}`),
  createCategory: (payload) =>
    apiRequest('/api/admin/categorys/', { method: 'POST', body: payload }),
  listImages: (page = 1) => apiRequest(`/api/admin/images/?page=${page}`),
  uploadImage: (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return apiRequest('/api/admin/images/', { method: 'POST', body: formData });
  },
  listDishes: (page = 1) => apiRequest(`/api/admin/dishes/?page=${page}`),
  createDish: (payload) =>
    apiRequest('/api/admin/dishes/', { method: 'POST', body: payload }),
  updateDish: (id, payload) =>
    apiRequest(`/api/admin/dishes/${id}/`, { method: 'PATCH', body: payload }),
  deleteDish: (id) => apiRequest(`/api/admin/dishes/${id}/`, { method: 'DELETE' }),
  listOrders: (page = 1) => apiRequest(`/api/admin/orders/?page=${page}`),
  updateOrderStatus: (id, status) =>
    apiRequest(`/api/admin/orders/${id}/status/`, {
      method: 'PATCH',
      body: { status },
    }),
};
