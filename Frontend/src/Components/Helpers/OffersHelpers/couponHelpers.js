
export const getCouponList = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.content)) return response.content;

  return [];
};

export const formatCoupon = (coupon) => ({
  id: coupon.couponId,
  code: coupon.couponCode,
  name: coupon.couponName || coupon.companyName || "-",

  discountType: coupon.discountType,

  type:
    coupon.discountType === "PERCENTAGE"
      ? "Percentage"
      : "Flat Amount",

  discount:
    coupon.discountType === "PERCENTAGE"
      ? `${coupon.discountValue}% OFF`
      : `₹${coupon.discountValue} OFF`,

  validUntil: coupon.validUntil
    ? new Date(coupon.validUntil).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "-",

  status: coupon.couponStatus,
  usage: coupon.totalUsage ?? 0,
  limit: coupon.usageLimit ?? "Unlimited",
});

export const calculateCouponSummary = (coupons) => {
  const totalCoupons = coupons.length;

  const activeCoupons = coupons.filter(
    (coupon) => coupon.couponStatus === "ACTIVE"
  ).length;

  const expiredCoupons = coupons.filter(
    (coupon) => coupon.couponStatus === "EXPIRED"
  ).length;

  const totalCouponUsage = coupons.reduce(
    (total, coupon) => total + Number(coupon.totalUsage || 0),
    0
  );

  return {
    totalCoupons,
    activeCoupons,
    expiredCoupons,
    totalCouponUsage,

    activeCouponsPercentage: totalCoupons
      ? (activeCoupons / totalCoupons) * 100
      : 0,

    expiredCouponPercentage: totalCoupons
      ? (expiredCoupons / totalCoupons) * 100
      : 0,

    monthOverMonthGrowth: 0,
  };
};

export const validateCouponForm = (form) => {
  if (!form.couponCode.trim()) {
    return "Please enter or generate a coupon code.";
  }

  if (!form.couponName.trim()) {
    return "Please enter a coupon name.";
  }

  if (
    !form.companyName.trim() ||
    !form.discountValue ||
    !form.validFrom ||
    !form.validUntil ||
    !form.applicability
  ) {
    return "Please fill in all required fields.";
  }

  if (form.validUntil < form.validFrom) {
    return "Valid Until must be after Valid From.";
  }

  const discountValue = Number(form.discountValue);

  if (!Number.isFinite(discountValue) || discountValue <= 0) {
    return "Discount value must be greater than zero.";
  }

  if (
    form.discountType === "Percentage" &&
    discountValue > 100
  ) {
    return "Percentage discount cannot exceed 100.";
  }

  if (
    form.usageLimit &&
    (!Number.isInteger(Number(form.usageLimit)) ||
      Number(form.usageLimit) <= 0)
  ) {
    return "Usage limit must be a positive whole number.";
  }

  return null;
};
