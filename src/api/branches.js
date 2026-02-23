import api from './axios';

// GET /api/v1/companies/{company}/branches
export const getBranches = (companyId, params = {}) =>
  api.get(`/companies/${companyId}/branches`, { params });

// GET /api/v1/companies/{company}/branches/{branch}
export const getBranch = (companyId, branchId) =>
  api.get(`/companies/${companyId}/branches/${branchId}`);
