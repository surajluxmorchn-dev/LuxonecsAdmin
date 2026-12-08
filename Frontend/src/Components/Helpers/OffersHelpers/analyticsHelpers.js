import { CAMPAIGN_STATUS_META, CAMPAIGN_TYPE_META, DISCOUNT_TYPE_META , METRIC_CONFIG,  FALLBACK_META} from "@/Components/Constants/analyticsConstants";

export const numberFormatter = new Intl.NumberFormat("en-IN");

export const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export const percentFormatter = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 1,
});


const pad = (n) => String(n).padStart(2, "0");

export function toApiDateTime(date) {
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
  );
}

// 1st of this month 00:00 -> 1st of next month 00:00
export function getCurrentMonthRange(now = new Date()) {
  const from = new Date(now.getFullYear(), now.getMonth(), 1);
  const until = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  return { from: toApiDateTime(from), until: toApiDateTime(until) };
}

export function formatRangeLabel({ from, until }) {
  const opts = { day: "numeric", month: "short", year: "numeric" };
  const start = new Date(from);
  const end = new Date(until);
  end.setDate(end.getDate() - 1); // `until` is exclusive
  return `${start.toLocaleDateString("en-IN", opts)} – ${end.toLocaleDateString("en-IN", opts)}`;
}

export function buildMetrics(summary) {
  return METRIC_CONFIG.map((cfg) => ({
    label: cfg.label,
    value: summary?.[cfg.valueKey] ?? 0,
    hasTrend: !!cfg.growthKey,
    change: cfg.growthKey ? Number(summary?.[cfg.growthKey] ?? 0) : 0,
    currency: !!cfg.currency,
    subtext: cfg.subtext(summary),
    icon: cfg.icon,
    accentColor: cfg.accentColor,
    iconBg: cfg.iconBg,
  }));
}

export function mapCampaign(row) {
  return {
    id: row.campaignId,
    name: row.campaignName,
    campaignType: row.campaignType,
    discountType: row.discountType,
    status: row.campaignStatus,
    redemptions: row.redemptionCount ?? 0,
    discount: row.totalDiscountGiven ?? 0,
    conversionRate: row.conversionRate ?? null,
    views: row.viewCount ?? 0,
  };
}

export const getDiscountTypeMeta = (v) => DISCOUNT_TYPE_META[v] || FALLBACK_META;
export const getCampaignTypeMeta = (v) => CAMPAIGN_TYPE_META[v] || FALLBACK_META;
export const getStatusMeta = (v) => CAMPAIGN_STATUS_META[v] || FALLBACK_META;

export function getErrorMessage(err) {
  return (
    err?.response?.data?.message ||
    err?.message ||
    "Failed to load offer analytics"
  );
}