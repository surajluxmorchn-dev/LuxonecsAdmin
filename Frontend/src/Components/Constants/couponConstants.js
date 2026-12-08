
export const initialForm = {
  couponCode: "",
  couponName: "",
  companyName: "",
  discountType: "PERCENTAGE",
  discountValue: "",
  validFrom: "",
  validUntil: "",
  usageLimit: "",
  applicability: "ALL_EVENTS",
  couponStatus: "ACTIVE",
};

export const initialSummary = {
  totalCoupons: 0,
  activeCoupons: 0,
  expiredCoupons: 0,
  totalCouponUsage: 0,
  activeCouponsPercentage: 0,
  expiredCouponPercentage: 0,
  monthOverMonthGrowth: 0,
};

export const couponTabs = [
  { label: "All Coupons", value: "ALL" },
  { label: "Active", value: "ACTIVE" },
  { label: "Expired", value: "EXPIRED" },
];

export const applicabilityOptions = [
  {
    value: "ALL_EVENTS",
    label: "All Events",
    description: "Available for all events",
  },
  {
    value: "SPECIFIC_EVENTS",
    label: "Specific Events",
    description: "Applicable to selected events",
  },
  {
    value: "SPECIFIC_VENDORS",
    label: "Specific Vendors",
    description: "Applicable to selected vendors",
  },
];
