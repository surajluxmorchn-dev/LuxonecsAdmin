import axiosClient from "./axios.js";

const encodeId = (id) => encodeURIComponent(id);

export async function fetchAdminUsers(params = {}) {
  const response = await axiosClient.get("users", { params });
  return response.data;
}

export async function fetchAdminSummary() {
  const response = await axiosClient.get("users/summary");
  return response.data;
}

export async function fetchAdminById(adminId) {
  const response = await axiosClient.get(`users/${encodeId(adminId)}`);
  return response.data;
}

export async function createAdmin(request) {
  const response = await axiosClient.post("users", request);
  return response.data;
}

export async function updateAdmin(adminId, request) {
  const response = await axiosClient.put(
    `users/${encodeId(adminId)}`,
    request,
  );
  return response.data;
}

export async function updateAdminStatus(adminId, status, updatedBy) {
  const response = await axiosClient.patch(
    `users/${encodeId(adminId)}/status`,
    null,
    { params: { status, updatedBy } },
  );
  return response.data;
}

export async function deleteAdmin(adminId) {
  const response = await axiosClient.delete(`users/${encodeId(adminId)}`);
  return response.data;
}

export async function exportAdminUsers(params = {}) {
  const response = await axiosClient.get("users/export", {
    params,
    responseType: "blob",
  });
  return response.data;
}

export async function fetchAdminRoles(params = {}) {
  const response = await axiosClient.get("roles", { params });
  return response.data;
}

export async function fetchAdminRole(roleId) {
  const response = await axiosClient.get(`roles/${encodeId(roleId)}`);
  return response.data;
}

export async function createAdminRole(request) {
  const response = await axiosClient.post("roles", request);
  return response.data;
}

export async function updateAdminRole(roleId, request) {
  const response = await axiosClient.put(
    `roles/${encodeId(roleId)}`,
    request,
  );
  return response.data;
}

export async function deleteAdminRole(roleId) {
  const response = await axiosClient.delete(`roles/${encodeId(roleId)}`);
  return response.data;
}

export async function fetchAdminPermissions() {
  const response = await axiosClient.get("permissions");
  return response.data;
}

export async function fetchAdminVendors(params = {}) {
  const response = await axiosClient.get("vendors", { params });
  const vendors = response.data?.data;
  if (!Array.isArray(vendors)) {
    throw new Error("The vendors response did not contain a data list.");
  }
  return vendors;
}

export async function fetchAdminRolePermissions(roleId) {
  const response = await axiosClient.get(
    `role-permissions/${encodeId(roleId)}`,
  );
  return response.data;
}

export async function assignAdminRolePermissions(request) {
  const response = await axiosClient.put("role-permissions", request);
  return response.data;
}

export async function fetchGlobalCommissions() {
  const response = await axiosClient.get("commissions/global");
  return response.data;
}

export async function createGlobalCommission(request) {
  const response = await axiosClient.post("commissions/global", request);
  return response.data;
}

export async function updateGlobalCommission(commissionId, request) {
  const response = await axiosClient.put(
    `commissions/global/${encodeId(commissionId)}`,
    request,
  );
  return response.data;
}

export async function updateGlobalCommissionStatus(
  commissionId,
  status,
  updatedBy,
) {
  const response = await axiosClient.patch(
    `commissions/global/${encodeId(commissionId)}/status`,
    null,
    { params: { status, updatedBy } },
  );
  return response.data;
}

export async function deleteGlobalCommission(commissionId) {
  const response = await axiosClient.delete(
    `commissions/global/${encodeId(commissionId)}`,
  );
  return response.data;
}

export async function fetchVendorCommissionRules() {
  const response = await axiosClient.get("commissions/vendor-rules");
  return response.data;
}

export async function createVendorCommissionRule(request) {
  const response = await axiosClient.post(
    "commissions/vendor-rules",
    request,
  );
  return response.data;
}

export async function updateVendorCommissionRule(ruleId, request) {
  const response = await axiosClient.put(
    `commissions/vendor-rules/${encodeId(ruleId)}`,
    request,
  );
  return response.data;
}

export async function updateVendorCommissionRuleStatus(
  ruleId,
  status,
  updatedBy,
) {
  const response = await axiosClient.patch(
    `commissions/vendor-rules/${encodeId(ruleId)}/status`,
    null,
    { params: { status, updatedBy } },
  );
  return response.data;
}

export async function deleteVendorCommissionRule(ruleId) {
  const response = await axiosClient.delete(
    `commissions/vendor-rules/${encodeId(ruleId)}`,
  );
  return response.data;
}

export async function fetchCommissionHistory() {
  const response = await axiosClient.get("commissions/history");
  return response.data;
}
