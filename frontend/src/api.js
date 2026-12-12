const BASE = '/api';

async function request(path, options = {}) {
  const { headers: customHeaders, ...restOptions } = options;
  const isFormData = restOptions.body instanceof FormData;

  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      ...restOptions,
      headers: isFormData
        ? customHeaders
        : { 'Content-Type': 'application/json', ...(customHeaders || {}) },
    });
  } catch {
    throw new Error('Unable to connect to the backend server on port 8081. Make sure Spring Boot is running.');
  }

  const rawText = await res.text();
  let data = null;
  if (rawText) {
    try {
      data = JSON.parse(rawText);
    } catch {
      data = null;
    }
  }

  if (!data) {
    if (res.status >= 500) {
      throw new Error('Backend server is unreachable or returned an error (port 8081).');
    }
    throw new Error(`Request failed with status ${res.status}`);
  }

  if (!res.ok || data.success === false) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  // Auth
  login: (email, password) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  // Registration & OTP (customer | merchant | admin)
  sendOtp: (role, payload) =>
    request(`/${role.toLowerCase()}/register/send-otp`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  verifyOtp: (role, email, otp) =>
    request(`/${role.toLowerCase()}/register/verify-otp`, {
      method: 'POST',
      body: JSON.stringify({ email, otp }),
    }),

  resendOtp: (role, email) =>
    request(`/${role.toLowerCase()}/register/resend-otp`, {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  registerDirect: (role, payload) =>
    request(`/${role.toLowerCase()}/register`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Customer
  getCategories: () => request('/customer/categories'),

  getCustomerProducts: ({ category = '', sort = '', search = '' } = {}) => {
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (sort) params.set('sort', sort);
    if (search) params.set('search', search);
    const qs = params.toString();
    return request(`/customer/products${qs ? `?${qs}` : ''}`);
  },

  addToCart: (customerId, productId) =>
    request(`/customer/${customerId}/cart/${productId}`, { method: 'POST' }),

  getCart: (customerId) => request(`/customer/${customerId}/cart`),

  increaseCartItem: (customerId, itemId) =>
    request(`/customer/${customerId}/cart/${itemId}/increase`, { method: 'PUT' }),

  decreaseCartItem: (customerId, itemId) =>
    request(`/customer/${customerId}/cart/${itemId}/decrease`, { method: 'PUT' }),

  removeCartItem: (customerId, itemId) =>
    request(`/customer/${customerId}/cart/${itemId}`, { method: 'DELETE' }),

  checkout: (customerId) =>
    request(`/customer/${customerId}/checkout`, { method: 'POST' }),

  confirmPayment: (customerId, orderId, razorpayPaymentId = '') =>
    request(`/customer/${customerId}/orders/${orderId}/confirm`, {
      method: 'POST',
      body: JSON.stringify({ razorpayPaymentId }),
    }),

  getCustomerOrders: (customerId) => request(`/customer/${customerId}/orders`),

  trackOrder: (customerId, orderId) =>
    request(`/customer/${customerId}/orders/${orderId}`),

  getCustomerProfile: (customerId) => request(`/customer/${customerId}/profile`),

  updateCustomerProfile: (customerId, payload) =>
    request(`/customer/${customerId}/profile`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  // Merchant
  getMerchantProducts: (merchantId) => request(`/merchant/${merchantId}/products`),

  getMerchantProduct: (merchantId, productId) =>
    request(`/merchant/${merchantId}/products/${productId}`),

  addMerchantProductMultipart: (merchantId, formData) =>
    request(`/merchant/${merchantId}/products/upload`, {
      method: 'POST',
      body: formData,
    }),

  updateMerchantProductMultipart: (merchantId, productId, formData) =>
    request(`/merchant/${merchantId}/products/${productId}/upload`, {
      method: 'PUT',
      body: formData,
    }),

  deleteMerchantProduct: (merchantId, productId) =>
    request(`/merchant/${merchantId}/products/${productId}`, { method: 'DELETE' }),

  getMerchantProfile: (merchantId) => request(`/merchant/${merchantId}/profile`),

  updateMerchantProfile: (merchantId, payload) =>
    request(`/merchant/${merchantId}/profile`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  // Admin
  getAdminProducts: () => request('/admin/products'),

  approveProduct: (productId) =>
    request(`/admin/products/${productId}/approve`, { method: 'PUT' }),

  rejectProduct: (productId, reason) =>
    request(`/admin/products/${productId}/reject?reason=${encodeURIComponent(reason)}`, {
      method: 'PUT',
    }),

  getAdminOrders: () => request('/admin/orders'),

  updateOrderStatus: (orderId, status) =>
    request(`/admin/orders/${orderId}/status?status=${encodeURIComponent(status)}`, {
      method: 'PUT',
    }),

  getAdminOverview: () => request('/admin/overview'),
};
