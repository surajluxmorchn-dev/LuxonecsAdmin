import apiClient from './axios.js';

const unwrap = (response) => response.data.data;

export const getVendorPerformance = async (params = {}) =>
  unwrap(await apiClient.get('/admin/vendor-performance', { params }));

export const getVendorPerformanceSummary = async (params = {}) =>
  unwrap(await apiClient.get('/admin/vendor-performance/summary', { params }));

export const getVendorPerformanceTrends = async (params = {}) =>
  unwrap(await apiClient.get('/admin/vendor-performance/trends', { params }));

export const getVendorRatingBreakdown = async (params = {}) =>
  unwrap(await apiClient.get('/admin/vendor-performance/rating-breakdown', { params }));

export const getVendorLeaderboard = async (params = {}) =>
  unwrap(await apiClient.get('/admin/vendor-performance/leaderboard', { params }));

export const getVendorPerformanceForVendor = async (vendorId, params = {}) =>
  unwrap(await apiClient.get(
    `/admin/vendor-performance/${encodeURIComponent(vendorId)}/summary`,
    { params }
  ));

export const getVendorPerformanceDashboard = async (params = {}) => {
  const [vendors, summary, trends, ratingBreakdown] = await Promise.all([
    getVendorLeaderboard(params),
    getVendorPerformanceSummary(params),
    getVendorPerformanceTrends(params),
    getVendorRatingBreakdown(params)
  ]);

  return { vendors, summary, trends, ratingBreakdown };
};
