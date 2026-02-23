import api from './axios';

// GET /api/v1/companies/{company}/products
export const getProducts = (companyId, params = {}) =>
  api.get(`/companies/${companyId}/products`, { params });

// GET /api/v1/companies/{company}/products/{product}
export const getProduct = (companyId, productId) =>
  api.get(`/companies/${companyId}/products/${productId}`);
