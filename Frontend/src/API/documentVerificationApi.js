import apiClient from './axios.js';

const unwrap = (response) => response.data.data;

export const getDocumentVendors = async () =>
  unwrap(await apiClient.get('/admin/document-verification/vendors'));

export const searchDocumentVendors = async (params = {}) =>
  unwrap(await apiClient.get('/admin/document-verification/vendors/search', { params }));

export const getDocumentVendor = async (vendorId) =>
  unwrap(await apiClient.get(`/admin/document-verification/vendors/${encodeURIComponent(vendorId)}`));

export const getVendorDocuments = async (vendorId, params = {}) =>
  unwrap(await apiClient.get(
    `/admin/document-verification/vendors/${encodeURIComponent(vendorId)}/documents`,
    { params }
  ));

export const getVendorDocumentSummary = async (vendorId) =>
  unwrap(await apiClient.get(
    `/admin/document-verification/vendors/${encodeURIComponent(vendorId)}/documents/summary`
  ));

export const getDocuments = async (params = {}) =>
  unwrap(await apiClient.get('/admin/document-verification/documents', { params }));

export const getDocumentSummary = async () =>
  unwrap(await apiClient.get('/admin/document-verification/documents/summary'));

export const getDocument = async (documentId) =>
  unwrap(await apiClient.get(`/admin/document-verification/documents/${encodeURIComponent(documentId)}`));

export const verifyDocument = async (documentId, request) =>
  unwrap(await apiClient.post(
    `/admin/document-verification/documents/${encodeURIComponent(documentId)}/verify`,
    request
  ));

export const rejectDocument = async (documentId, request) =>
  unwrap(await apiClient.post(
    `/admin/document-verification/documents/${encodeURIComponent(documentId)}/reject`,
    request
  ));
