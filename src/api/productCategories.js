import api from './axios';

// GET /api/v1/companies/{company}/product-categories
export const getProductCategories = (companyId, params = {}) =>
  api.get(`/companies/${companyId}/product-categories`, { params });

// GET /api/v1/companies/{company}/product-categories/{productCategory}
export const getProductCategory = (companyId, categoryId) =>
  api.get(`/companies/${companyId}/product-categories/${categoryId}`);
