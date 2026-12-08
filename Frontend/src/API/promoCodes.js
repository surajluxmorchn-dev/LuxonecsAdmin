// import {
//   adminHeaders,
//   apiRequest,
//   buildQueryString,
//   fetchAllPages,
// } from "./client.js";

// export function getPromoCodes(filters = {}) {
//   return apiRequest(`/api/admin/promo-codes${buildQueryString(filters)}`);
// }

// export function getAllPromoCodes(filters = {}) {
//   return fetchAllPages(getPromoCodes, filters);
// }

// export function getPromoCode(promoCodeId) {
//   return apiRequest(`/api/admin/promo-codes/${promoCodeId}`);
// }

// export function createPromoCode(data, adminId) {
//   return apiRequest("/api/admin/promo-codes", {
//     method: "POST",
//     headers: {
//       ...adminHeaders(adminId),
//       "Content-Type": "application/json",
//     },
//     body: JSON.stringify(data),
//   });
// }

// export function updatePromoCodeStatus(promoCodeId, data, adminId) {
//   return apiRequest(`/api/admin/promo-codes/${promoCodeId}/status`, {
//     method: "PATCH",
//     headers: {
//       ...adminHeaders(adminId),
//       "Content-Type": "application/json",
//     },
//     body: JSON.stringify(data),
//   });
// }

// export function archivePromoCode(promoCodeId, adminId) {
//   return apiRequest(`/api/admin/promo-codes/${promoCodeId}`, {
//     method: "DELETE",
//     headers: adminHeaders(adminId),
//   });
// }

// export function getPromoCodeSummary() {
//   return apiRequest("/api/admin/promo-codes/summary");
// }

// export function getPromoCodeReferrals(promoCodeId) {
//   return apiRequest(`/api/admin/promo-codes/${promoCodeId}/referrals`);
// }
