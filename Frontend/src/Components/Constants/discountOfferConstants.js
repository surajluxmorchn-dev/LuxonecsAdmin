
export const ADMIN_ID = "ADM001";

export const initialOfferForm = {
  offerName: "",
  offerCode: "",
  description: "",
  discountType: "Percentage",
  discountValue: "",
  validFrom: "",
  validUntil: "",
  applicability: "ALL_EVENTS",
  applicableEvents: "",
  globalLimit: "",
  perUserLimit: "1",
  minimumOrderValue: "",
  maximumDiscount: "",
  unlimitedUsage: false,
  enabled: true,
  offerStatus: "ACTIVE",
};

export const initialOfferSummary = {
  totalOffers: 0,
  activeOffers: 0,
  inactiveOffers: 0,
  expiredOffers: 0,
  percentageDiscounts: 0,
  flatRateDiscounts: 0,
  totalRedemptions: 0,
};

export const offerStatusOptions = [
  { label: "All Statuses", value: "ALL" },
  { label: "Active", value: "ACTIVE" },
  { label: "Inactive", value: "INACTIVE" },
  { label: "Scheduled", value: "SCHEDULED" },
  { label: "Expired", value: "EXPIRED" },
  { label: "Paused", value: "PAUSED" },
  { label: "Completed", value: "COMPLETED" },
  { label: "Exhausted", value: "EXHAUSTED" },
  { label: "Archived", value: "ARCHIVED" },
];

export const offerDiscountTypeOptions = [
  { label: "All Discount Types", value: "ALL" },
  { label: "Percentage", value: "PERCENTAGE" },
  { label: "Flat Amount", value: "FLAT_AMOUNT" },
];

export const offerSortOptions = [
  { label: "Newest First", value: "createdAt:DESC" },
  { label: "Oldest First", value: "createdAt:ASC" },
];

export const initialOfferFilters = {
  search: "",
  status: "ALL",
  discountType: "ALL",
  sort: "createdAt:DESC",
  page: 0,
  size: 10,
};

export const buildOfferFilterParams = ({
  search = "",
  status = "ALL",
  discountType = "ALL",
  sort = "createdAt:DESC",
  page = 0,
  size = 10,
}) => {
  const [sortBy, sortDirection] = sort.split(":");

  const params = {
    page,
    size,
    sortBy,
    sortDirection,
  };

  if (search.trim()) {
    params.search = search.trim();
  }

  if (status !== "ALL") {
    params.status = status;
  }

  if (discountType !== "ALL") {
    params.discountType = discountType;
  }

  return params;
};