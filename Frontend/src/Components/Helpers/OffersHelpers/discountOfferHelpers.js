
export const getOfferList = (response) => {
  const content =
    response?.data?.content ??
    response?.content ??
    response?.data;

  return Array.isArray(content) ? content : [];
};

export const getOfferPageInfo = (response) => {
  const pageData = response?.data ?? response ?? {};

  return {
    page: Number(pageData.page ?? 0),
    size: Number(pageData.size ?? 10),
    totalElements: Number(pageData.totalElements ?? 0),
    totalPages: Number(pageData.totalPages ?? 0),
    first: Boolean(pageData.first ?? true),
    last: Boolean(pageData.last ?? true),
    hasNext: Boolean(pageData.hasNext ?? false),
    hasPrevious: Boolean(pageData.hasPrevious ?? false),
  };
};

export const formatOffer = (offer) => {
  const typeLabel =
    offer.discountType === "PERCENTAGE"
      ? "Percentage"
      : "Flat Amount";

  const discountLabel =
    offer.discountType === "PERCENTAGE"
      ? `${Number(offer.discountValue)}% OFF`
      : `₹${Number(offer.discountValue).toLocaleString("en-IN")} OFF`;

  const formatDate = (value) => {
    if (!value) return "-";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return {
    id: offer.offerId ?? offer.campaignId,
    offerId: offer.offerId ?? offer.campaignId,
    code: offer.offerCode ?? "-",
    name: offer.offerName ?? "-",
    description: offer.description ?? "",
    discountType: offer.discountType,
    type: typeLabel,
    discount: discountLabel,
    validFrom: offer.validFrom,
    validUntil: offer.validUntil,
    validDate: `${formatDate(offer.validFrom)} - ${formatDate(offer.validUntil)}`,
    status: offer.offerStatus ?? "INACTIVE",
    enabled: Boolean(offer.enabled),
    usage: Number(offer.totalRedemptions ?? 0),
    limit: offer.unlimitedUsage
      ? "Unlimited"
      : (offer.globalLimit ?? 0),
    minimumOrderValue: offer.minimumOrderValue,
    maximumDiscount: offer.maximumDiscount,
    applicability: offer.applicability,
    applicableEvents: offer.applicableEvents ?? [],
  };
};


export const validateOfferForm = (form) => {
  if (!form.offerName.trim()) return "Please enter an offer name.";
  if (!form.offerCode.trim()) return "Please enter an offer code.";
  if (!form.discountValue) return "Please enter a discount value.";

  if (!form.validFrom || !form.validUntil) {
    return "Please select both start and end dates.";
  }

  const value = Number(form.discountValue);

  if (!Number.isFinite(value) || value <= 0) {
    return "Discount value must be greater than zero.";
  }

  if (form.discountType === "Percentage" && value > 100) {
    return "Percentage discount cannot exceed 100%.";
  }

  if (new Date(form.validUntil) < new Date(form.validFrom)) {
    return "End date must be after the start date.";
  }

  if (!form.unlimitedUsage && form.globalLimit !== "") {
    if (
      !Number.isInteger(Number(form.globalLimit)) ||
      Number(form.globalLimit) < 1
    ) {
      return "Global usage limit must be a positive whole number.";
    }
  }

  if (form.perUserLimit !== "") {
    if (
      !Number.isInteger(Number(form.perUserLimit)) ||
      Number(form.perUserLimit) < 1
    ) {
      return "Per-user limit must be a positive whole number.";
    }
  }

  if (
    form.minimumOrderValue !== "" &&
    Number(form.minimumOrderValue) < 0
  ) {
    return "Minimum order value cannot be negative.";
  }

  if (
    form.maximumDiscount !== "" &&
    Number(form.maximumDiscount) <= 0
  ) {
    return "Maximum discount must be greater than zero.";
  }

  return null;
};


export const buildOfferPayload = (form) => {
  const dateTime = (date, end = false) =>
    `${date}T${end ? "23:59:59" : "00:00:00"}`;

  const applicableEvents =
    form.applicability === "SPECIFIC_EVENTS"
      ? form.applicableEvents
          .split(",")
          .map((eventId) => eventId.trim())
          .filter(Boolean)
      : [];

 return {
  offerName: form.offerName.trim(),
  offerCode: form.offerCode.trim().toUpperCase(),
  description: form.description.trim(),

  discountType:
    form.discountType === "Percentage"
      ? "PERCENTAGE"
      : "FLAT_AMOUNT",

  discountValue: Number(form.discountValue),

  validFrom: dateTime(form.validFrom),
  validUntil: dateTime(form.validUntil, true),

  applicability: form.applicability,
  applicableEvents,

  offerStatus: form.offerStatus, // Added

  globalLimit:
    form.unlimitedUsage || form.globalLimit === ""
      ? null
      : Number(form.globalLimit),

  perUserLimit:
    form.perUserLimit === ""
      ? null
      : Number(form.perUserLimit),

  minimumOrderValue:
    form.minimumOrderValue === ""
      ? null
      : Number(form.minimumOrderValue),

  maximumDiscount:
    form.discountType === "Percentage" &&
    form.maximumDiscount !== ""
      ? Number(form.maximumDiscount)
      : null,

  unlimitedUsage: Boolean(form.unlimitedUsage),
  enabled: Boolean(form.enabled),
};
};

export const getApiErrorMessage = (error, fallback) => {
  const data = error?.response?.data;
  const validationErrors = data?.errors;

  if (Array.isArray(validationErrors) && validationErrors.length) {
    return validationErrors
      .map((item) => item.defaultMessage || item.message)
      .filter(Boolean)
      .join(", ");
  }

  return (
    data?.message ||
    data?.error ||
    error?.message ||
    fallback
  );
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
