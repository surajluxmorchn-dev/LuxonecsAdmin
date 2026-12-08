// src/Components/Constants/validityConstants.js

export const TAB_OFFERS = "Offers";
export const TAB_COUPONS = "Coupons";
export const TABS = [TAB_OFFERS, TAB_COUPONS];

export const ALL_STATUS = "All Status";
export const ALL_TYPES = "All Types";

export const SEARCH_DEBOUNCE_MS = 400;

// Defaults sent with every offers request
export const OFFER_QUERY_DEFAULTS = {
  size: 10,
  sortBy: "createdAt",
  sortDirection: "DESC",
};

// Query param names sent to getAllOffers / getAllCoupons
export const FILTER_PARAM_NAMES = {
  search: "search",
  status: "status",
  discountType: "discountType",
};

// UI label -> value the API expects
export const STATUS_API_VALUES = {
  Active: "ACTIVE",
  Scheduled: "SCHEDULED",
  Inactive: "INACTIVE",
  Paused: "PAUSED",
  Completed: "COMPLETED",
  Expired: "EXPIRED",
  Exhausted: "EXHAUSTED",
};

export const TYPE_API_VALUES = {
  Percentage: "PERCENTAGE",
  "Flat Amount": "FLAT_AMOUNT",
};

export const STATUS_OPTIONS = [ALL_STATUS, ...Object.keys(STATUS_API_VALUES)];
export const TYPE_OPTIONS = [ALL_TYPES, ...Object.keys(TYPE_API_VALUES)];

/* ---------------- PUT payload mapping ---------------- */

// Form field -> JSON field name the PUT endpoint expects.
// Offers match the GET /offers response. The Coupons names are a guess:
// change them to match your coupon create/update DTO.
export const PAYLOAD_FIELD_MAP = {
  [TAB_OFFERS]: {
    title: "offerName",
    status: "offerStatus",
    code: "offerCode",
    discountType: "discountType",
    value: "discountValue",
    start: "validFrom",
    end: "validUntil",
    description: "description",
  },
  [TAB_COUPONS]: {
    title: "couponName",
    status: "status",
    code: "couponCode",
    discountType: "discountType",
    value: "discountValue",
    start: "validFrom",
    end: "validUntil",
    description: "description",
  },
};

// Fields copied unchanged from the existing record so a full PUT
// doesn't wipe values the form doesn't edit.
export const PRESERVED_FIELDS = {
  [TAB_OFFERS]: [
    "campaignId",
    "applicability",
    "applicableEvents",
    "enabled",
    "globalLimit",
    "perUserLimit",
    "maximumDiscount",
    "minimumOrderValue",
    "unlimitedUsage",
  ],
  [TAB_COUPONS]: [
    "applicability",
    "applicableEvents",
    "enabled",
    "globalLimit",
    "perUserLimit",
    "maximumDiscount",
    "minimumOrderValue",
    "unlimitedUsage",
  ],
};

export const emptyEditForm = {
  title: "",
  code: "",
  discountType: "Percentage",
  status: "Active",
  value: "",
  start: "",
  end: "",
  description: "",
};