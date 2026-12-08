// src/Components/Helpers/OffersHelpers/validityHelpers.js

import {
  ALL_STATUS,
  ALL_TYPES,
  FILTER_PARAM_NAMES,
  PAYLOAD_FIELD_MAP,
  PRESERVED_FIELDS,
  STATUS_API_VALUES,
  TYPE_API_VALUES,
} from "@/Components/Constants/validityConstants";

export function formatDate(value, includeYear = true) {
  if (!value) return "—";

  const options = { day: "2-digit", month: "short" };
  if (includeYear) options.year = "numeric";

  const dateOnly = String(value).slice(0, 10);
  const date = new Date(`${dateOnly}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-GB", options);
}

// "2026-12-08T00:00:00" -> "2026-12-08" (for <input type="date">)
export function toDateInput(value) {
  return value ? String(value).slice(0, 10) : "";
}

export function capitalize(value) {
  if (!value) return "";
  const text = String(value).replace(/_/g, " ").toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// "PERCENTAGE" -> "Percentage", "FLAT_AMOUNT" / "FLAT" -> "Flat Amount"
export function normalizeType(value) {
  const text = String(value ?? "").toLowerCase();
  if (text.includes("flat") || text.includes("fixed")) return "Flat Amount";
  if (text.includes("percent")) return "Percentage";
  return capitalize(value);
}

export function statusColor(status) {
  switch (status) {
    case "Active":
      return "green";
    case "Scheduled":
      return "blue";
    case "Expired":
    case "Exhausted":
      return "red";
    case "Paused":
    case "Inactive":
      return "gray";
    default:
      return "orange";
  }
}

// Maps whatever formatOffer / formatCoupon returns into the table row shape.
// `raw` keeps the original item so the edit form can preload it.
export function toRow(item, kind) {
  return {
    id: item.id ?? item.offerId ?? item.couponId,
    kind,
    title: item.title ?? item.name ?? item.offerName ?? item.couponName ?? "",
    code: item.code ?? item.couponCode ?? item.offerCode ?? "",
    discountType: normalizeType(
      item.discountType ?? item.couponType ?? item.offerType ?? item.type
    ),
    value: item.value ?? item.discountValue ?? item.discount ?? 0,
    start: item.start ?? item.startDate ?? item.validFrom ?? "",
    end:
      item.end ??
      item.endDate ??
      item.validUntil ??
      item.validTo ??
      item.expiryDate ??
      "",
    status: capitalize(item.status ?? item.offerStatus ?? item.couponStatus),
    description: item.description ?? "",
    raw: item,
  };
}

// UI filter state -> API query params
export function buildFilterParams({ search, status, discountType }) {
  const params = {};

  const term = (search ?? "").trim();
  if (term) params[FILTER_PARAM_NAMES.search] = term;

  if (status !== ALL_STATUS) {
    params[FILTER_PARAM_NAMES.status] = STATUS_API_VALUES[status] ?? status;
  }

  if (discountType !== ALL_TYPES) {
    params[FILTER_PARAM_NAMES.discountType] =
      TYPE_API_VALUES[discountType] ?? discountType;
  }

  return params;
}

// Row -> initial edit form values
export function rowToForm(row) {
  return {
    title: row.title,
    code: row.code,
    discountType: row.discountType || "Percentage",
    value: String(row.value ?? ""),
    start: toDateInput(row.start),
    end: toDateInput(row.end),
    status: row.status || "Active",
    description: row.description ?? "",
  };
}

// Returns an error message, or "" when the form is valid
export function validateEditForm(form) {
  if (!form.title.trim()) return "Title is required.";

  const value = Number(form.value);
  if (!form.value || Number.isNaN(value) || value <= 0) {
    return "Discount value must be greater than 0.";
  }
  if (form.discountType === "Percentage" && value > 100) {
    return "A percentage discount can't be more than 100.";
  }

  if (!form.start || !form.end) return "Start and end dates are required.";
  if (form.end < form.start) return "End date can't be before the start date.";

  return "";
}

// Edit form -> PUT request body
export function buildUpdatePayload(kind, form, raw = {}) {
  const map = PAYLOAD_FIELD_MAP[kind];
  const payload = {};

  (PRESERVED_FIELDS[kind] || []).forEach((field) => {
    if (raw[field] !== undefined) payload[field] = raw[field];
  });

  payload[map.title] = form.title.trim();
  payload[map.code] = form.code;
  payload[map.discountType] =
    TYPE_API_VALUES[form.discountType] ?? form.discountType;
  payload[map.value] = Number(form.value);
  payload[map.start] = `${form.start}T00:00:00`;
  payload[map.end] = `${form.end}T23:59:59`;
  payload[map.status] = STATUS_API_VALUES[form.status] ?? form.status;
  payload[map.description] = form.description.trim();

  return payload;
}

export function getErrorMessage(error, fallback = "Something went wrong.") {
  return (
    error?.response?.data?.message || error?.message || fallback
  );
}