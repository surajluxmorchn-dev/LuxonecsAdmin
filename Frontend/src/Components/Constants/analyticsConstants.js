import {
  BadgeCheck,
  BadgePercent,
  Sparkles,
  ShoppingBag,
} from "lucide-react";

export const METRIC_CONFIG = [
  {
    key: "redemptions",
    label: "Redemption Count",
    valueKey: "redemptionCount",
    growthKey: "redemptionGrowthPercentage",
    subtext: () => "vs last month",
    icon: BadgeCheck,
    accentColor: "#08735d",
    iconBg: "#ecfdf5",
  },
  {
    key: "discount",
    label: "Total Discount Given",
    valueKey: "totalDiscountGiven",
    growthKey: "discountGrowthPercentage",
    currency: true,
    subtext: () => "vs last month",
    icon: BadgePercent,
    accentColor: "#0284c7",
    iconBg: "#f0f9ff",
  },
  {
    key: "activeCampaigns",
    label: "Active Campaigns",
    valueKey: "activeCampaigns",
    subtext: () => "currently running",
    icon: Sparkles,
    accentColor: "#7c3aed",
    iconBg: "#f5f3ff",
  },
  {
    key: "orders",
    label: "Orders using coupons",
    valueKey: "ordersUsingCoupons",
    subtext: (summary) =>
      summary?.conversionRate != null
        ? `${summary.conversionRate}% conversion`
        : "",
    icon: ShoppingBag,
    accentColor: "#d97706",
    iconBg: "#fffbeb",
  },
];

export const DISCOUNT_TYPE_META = {
  PERCENTAGE: { label: "Percentage", color: "teal" },
  FLAT_AMOUNT: { label: "Flat Amount", color: "purple" },
};

export const CAMPAIGN_TYPE_META = {
  DISCOUNT_OFFER: { label: "Discount Offer", color: "blue" },
  COUPON: { label: "Coupon", color: "orange" },
  PROMO_CODE: { label: "Promo Code", color: "pink" },
};

export const CAMPAIGN_STATUS_META = {
  ACTIVE: { label: "Active", color: "green" },
  SCHEDULED: { label: "Scheduled", color: "blue" },
  PAUSED: { label: "Paused", color: "yellow" },
  INACTIVE: { label: "Inactive", color: "gray" },
  EXPIRED: { label: "Expired", color: "red" },
};

export const FALLBACK_META = { label: "—", color: "gray" };