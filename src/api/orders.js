import api from './axios';

// GET /api/v1/companies/{company}/branches/{branch}/orders
export const getOrders = (companyId, branchId, params = {}) =>
  api.get(`/companies/${companyId}/branches/${branchId}/orders`, { params });

// GET /api/v1/companies/{company}/branches/{branch}/orders/{order}
export const getOrder = (companyId, branchId, orderId) =>
  api.get(`/companies/${companyId}/branches/${branchId}/orders/${orderId}`);

// POST /api/v1/companies/{company}/branches/{branch}/orders
export const createOrder = (companyId, branchId, data) =>
  api.post(`/companies/${companyId}/branches/${branchId}/orders`, data);

// PATCH /api/v1/companies/{company}/branches/{branch}/orders/{order}/status
export const updateOrderStatus = (companyId, branchId, orderId, status) =>
  api.patch(`/companies/${companyId}/branches/${branchId}/orders/${orderId}/status`, { status });
