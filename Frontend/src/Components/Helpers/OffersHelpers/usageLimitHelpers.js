import { discountTypeToBackend } from "@/Components/Helpers/OffersHelpers/promoCodeHelpers";

import {
  USAGE_APPLICABILITY,
  USAGE_CAMPAIGN_TYPE,
  USAGE_DISCOUNT_TYPE_MAP,
  USAGE_ERROR_MESSAGE,
} from "@/Components/Constants/usageLimitConstants";


export const getUsagePromoCodePayload = (formData) => ({
  promoCode: String(formData.couponCode || "")
    .replace(/\s+/g, "")
    .toUpperCase(),

  campaignName: String(formData.couponName || "").trim(),

  campaignType: USAGE_CAMPAIGN_TYPE,

  description: formData.description?.trim() || "",

  discountType:
    USAGE_DISCOUNT_TYPE_MAP[formData.discountType] ||
    discountTypeToBackend(formData.discountType),

  discountValue: Number(formData.discountValue),

  validFrom: `${formData.validFrom}T00:00:00`,

  validUntil: `${formData.expiryDate}T23:59:59`,

  usageLimit: Number(formData.globalLimit),

  perUserLimit: Number(formData.perUserLimit),

  minimumOrderValue: Number(formData.minimumOrderValue),

  maximumDiscount: null,

  applicability: USAGE_APPLICABILITY,

  applicableEvents: [],

  // Works for "Active", "ACTIVE", "active"...
  enabled: String(formData.status).toUpperCase() === "ACTIVE",
});

export const getApiErrorMessage = (error) => {
  const data = error?.response?.data;

  if (data?.errors && Object.keys(data.errors).length > 0) {
    return Object.entries(data.errors)
      .map(([field, message]) => `${field}: ${message}`)
      .join(" | ");
  }

  return data?.message || error?.message || USAGE_ERROR_MESSAGE;
};