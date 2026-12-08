export const PROMO_CODE_ADMIN_ID = "ADM001";

export const INITIAL_PROMO_FORM = {
  campaignType: "Marketing",
  promoCode: "",
  campaignName: "",
  discountType: "Percentage",
  discountValue: "",
  validFrom: "",
  validUntil: "",
  usageLimit: "",
  perUserLimit: "",
  minimumOrderValue: "",
  maximumDiscount: "",
  description: "",
  applicableTo: "All Events",
};

export const CAMPAIGN_FILTER_OPTIONS = [
  { label: "All Campaign Type", value: "All Campaign Type" },
  { label: "Marketing", value: "MARKETING" },
  { label: "Referral", value: "REFERRAL" },
];

export const STATUS_FILTER_OPTIONS = [
  { label: "All Statuses", value: "All Statuses" },
  { label: "Active", value: "Active" },
  { label: "Inactive", value: "Inactive" },
  { label: "Scheduled", value: "Scheduled" },
  { label: "Expired", value: "Expired" },
  { label: "Paused", value: "Paused" },
  { label: "Completed", value: "Completed" },
  { label: "Exhausted", value: "Exhausted" },
  { label: "Archived", value: "Archived" },
];

export const PROMO_CODE_STATS_CONFIG = [
  {
    title: "Total Promo Code",
    key: "totalPromoCodes",
    color: "#693c80",
  },
  {
    title: "Active Codes",
    key: "activeCodes",
    color: "#159947",
  },
  {
    title: "Inactive Code",
    key: "inactiveCodes",
    color: "#344054",
  },
  {
    title: "Total Redemptions",
    key: "totalRedemptions",
    color: "#075d4b",
  },
];

export const DEFAULT_PROMO_PAGE = 0;
export const DEFAULT_PROMO_PAGE_SIZE = 10;