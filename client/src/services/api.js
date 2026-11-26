const BASE = import.meta.env.VITE_API_URL || '/api';
const TOKEN_KEY = 'adminToken';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(path, { method = 'GET', body, auth = false } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth && getToken()) headers.Authorization = `Bearer ${getToken()}`;

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.message || `Lỗi ${res.status}`, res.status);
  return data;
}

// Tạo bộ CRUD cho một tài nguyên cần quyền admin khi ghi
const crud = (base) => ({
  create: (body) => request(base, { method: 'POST', body, auth: true }),
  update: (id, body) => request(`${base}/${id}`, { method: 'PUT', body, auth: true }),
  remove: (id) => request(`${base}/${id}`, { method: 'DELETE', auth: true }),
});

export const api = {
  // Auth
  login: (username, password) => request('/auth/login', { method: 'POST', body: { username, password } }),
  me: () => request('/auth/me', { auth: true }),

  // Public data
  getItems: () => request('/marketplace'),
  getServices: () => request('/services'),
  getPromotions: () => request('/promotions'),
  getSettings: () => request('/settings'),
  trackView: (id) => request(`/marketplace/${id}/view`, { method: 'POST' }),
  createOrder: (customer, items) =>
    request('/orders', {
      method: 'POST',
      body: { customer, items: items.map(({ id, quantity }) => ({ id, quantity })) },
    }),

  // Admin
  createItem: crud('/marketplace').create,
  updateItem: crud('/marketplace').update,
  deleteItem: crud('/marketplace').remove,

  getAllServices: () => request('/services/all', { auth: true }),
  createService: crud('/services').create,
  updateService: crud('/services').update,
  deleteService: crud('/services').remove,

  createPromotion: crud('/promotions').create,
  updatePromotion: crud('/promotions').update,
  deletePromotion: crud('/promotions').remove,

  updateSettings: (body) => request('/settings', { method: 'PUT', body, auth: true }),

  getOrders: (params = {}) => {
    const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString();
    return request(`/orders${qs ? `?${qs}` : ''}`, { auth: true });
  },
  getOrderStats: () => request('/orders/stats', { auth: true }),
  updateOrder: (id, body) => request(`/orders/${id}`, { method: 'PATCH', body, auth: true }),
  deleteOrder: (id) => request(`/orders/${id}`, { method: 'DELETE', auth: true }),
};
