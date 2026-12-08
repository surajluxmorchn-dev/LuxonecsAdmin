
export const campaignTypeToBackend = (value) => {
  const values = {
    Marketing: "MARKETING",
    Referral: "REFERRAL",
    MARKETING: "MARKETING",
    REFERRAL: "REFERRAL",
  };

  return values[value] || value;
};

export const campaignTypeToUI = (value) => {
  const values = {
    MARKETING: "Marketing",
    REFERRAL: "Referral",
  };

  return values[value] || value || "-";
};

export const discountTypeToBackend = (value) => {
  const values = {
    Percentage: "PERCENTAGE",
    "Flat Rate": "FLAT_AMOUNT",
    "Flat Amount": "FLAT_AMOUNT",
    PERCENTAGE: "PERCENTAGE",
    FLAT_AMOUNT: "FLAT_AMOUNT",
  };

  return values[value] || value;
};

export const discountTypeToUI = (value) => {
  const values = {
    PERCENTAGE: "Percentage",
    FLAT_AMOUNT: "Flat Rate",
  };

  return values[value] || value || "-";
};

export const applicabilityToBackend = (value) => {
  const values = {
    "All Events": "ALL_EVENTS",
    "Selected Events": "SELECTED_EVENTS",
    ALL_EVENTS: "ALL_EVENTS",
    SELECTED_EVENTS: "SELECTED_EVENTS",
  };

  return values[value] || value;
};

export const statusToUI = (value) => {
  const values = {
    ACTIVE: "Active",
    INACTIVE: "Inactive",
    SCHEDULED: "Scheduled",
    EXPIRED: "Expired",
    PAUSED: "Paused",
    COMPLETED: "Completed",
    EXHAUSTED: "Exhausted",
    ARCHIVED: "Archived",
  };

  return values[value] || value || "-";
};

export const formatDiscount = (type, value) => {
  if (value === null || value === undefined) return "-";

  if (type === "PERCENTAGE") {
    return `${Number(value)}% OFF`;
  }

  return `₹${Number(value).toLocaleString("en-IN")} OFF`;
};

export const formatDate = (value) => {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const formatDateRange = (from, until) => {
  if (!from || !until) return "-";

  return `${formatDate(from)} - ${formatDate(until)}`;
};

export const formatUsage = (usageLimit) => {
  if (usageLimit === null || usageLimit === undefined) {
    return "Unlimited";
  }

  return Number(usageLimit).toLocaleString("en-IN");
};

export const mapPromoCode = (item) => ({
  ...item,

  code: item.promoCode,
  name: item.campaignName,

  campaignType: campaignTypeToUI(item.campaignType),

  discount: formatDiscount(
    item.discountType,
    item.discountValue
  ),

  validDate: formatDateRange(
    item.validFrom,
    item.validUntil
  ),

  validFrom: item.validFrom?.slice(0, 10) || "",
  validUntil: item.validUntil?.slice(0, 10) || "",

  usage: formatUsage(item.usageLimit),

  status: statusToUI(item.campaignStatus),
});

export const mapPromoCodes = (items = []) =>
  items.map(mapPromoCode);

export const getPromoCodeList = (response) =>
  response?.data?.content || [];

export const getPromoCodeSummary = (response) =>
  response?.data || {};

export const getPromoCodePayload = (form) => ({
  promoCode: form.promoCode.trim().toUpperCase(),

  campaignName: form.campaignName.trim(),

  campaignType: campaignTypeToBackend(form.campaignType),

  description: form.description?.trim() || "",

  discountType: discountTypeToBackend(form.discountType),

  discountValue: Number(form.discountValue),

  validFrom: `${form.validFrom}T00:00:00`,

  validUntil: `${form.validUntil}T23:59:59`,

  usageLimit:
    form.usageLimit === ""
      ? null
      : Number(form.usageLimit),

  perUserLimit: form.perUserLimit
    ? Number(form.perUserLimit)
    : null,

  minimumOrderValue: form.minimumOrderValue
    ? Number(form.minimumOrderValue)
    : null,

  maximumDiscount: form.maximumDiscount
    ? Number(form.maximumDiscount)
    : null,

  applicability: applicabilityToBackend(form.applicableTo),

  applicableEvents: form.applicableEvents || [],

  enabled: true,
});

export const filterPromoCodes = (
  promoCodes,
  searchValue,
  activeTab,
  campaignFilter,
  selectedDate,
  statusFilter
) => {
  return promoCodes.filter((promo) => {
    const search = searchValue.trim().toLowerCase();

    const searchMatch =
      !search ||
      promo.code?.toLowerCase().includes(search) ||
      promo.name?.toLowerCase().includes(search);

    const tabMatch =
      activeTab === "All Promo Codes" ||
      promo.status === activeTab;

    const campaignMatch =
      campaignFilter === "All Campaign Type" ||
      promo.campaignType === campaignFilter;

    const dateMatch =
      !selectedDate ||
      (
        selectedDate >= promo.validFrom &&
        selectedDate <= promo.validUntil
      );

    const statusMatch =
      !statusFilter ||
      statusFilter === "All Statuses" ||
      promo.status === statusFilter;

    return (
      searchMatch &&
      tabMatch &&
      campaignMatch &&
      dateMatch &&
      statusMatch
    );
  });
};

export const buildPromoCodeFilterParams = ({
  search,
  status,
  promoCampaignType,
  startDate,
  endDate,
  page,
  size,
}) => {
  const params = {
    page,
    size,
  };

  if (search) {
    params.search = search;
  }

  if (promoCampaignType && promoCampaignType !== "ALL") {
    params.promoCampaignType = promoCampaignType;
  }

  if (status && status !== "ALL") {
    params.status = status;
  }

  if (startDate) {
    params.startDate = startDate;
  }

  if (endDate) {
    params.endDate = endDate;
  }

  return params;
};