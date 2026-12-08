import { useCallback, useEffect, useState } from "react";

import {
  getAllCoupons,
  getCouponSummary,
  generateCouponCodeApi,
  checkCouponCodeApi,
  createCouponApi,
} from "@/API/adminApi";

import {
  getCouponList,
  formatCoupon,
} from "@/Components/Helpers/OffersHelpers/couponHelpers";

import { initialSummary } from "@/Components/Constants/couponConstants";

export const useCoupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [summary, setSummary] = useState(initialSummary);

  const [couponsLoading, setCouponsLoading] = useState(false);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [codeLoading, setCodeLoading] = useState(false);
  const [formLoading, setFormLoading] = useState(false);

  // Get all coupons. Supports search and filter parameters.
  const fetchCoupons = useCallback(async (params = {}) => {
    try {
      setCouponsLoading(true);

      const response = await getAllCoupons(params);
      const data = getCouponList(response);

      setCoupons(data.map(formatCoupon));
      return data;
    } catch (error) {
      console.error("Get All Coupons Error:", error);
      throw error;
    } finally {
      setCouponsLoading(false);
    }
  }, []);

  // Get coupon summary.
  const fetchCouponSummary = useCallback(async () => {
    try {
      setSummaryLoading(true);

      const response = await getCouponSummary();

      const summaryData =
        response?.summary ||
        response?.data ||
        response;

      setSummary({
        ...initialSummary,
        ...summaryData,
      });

      return summaryData;
    } catch (error) {
      console.error("Get Coupon Summary Error:", error);
      throw error;
    } finally {
      setSummaryLoading(false);
    }
  }, []);

  // Generate coupon code.
  const generateCouponCode = useCallback(async () => {
    try {
      setCodeLoading(true);

      return await generateCouponCodeApi();
    } finally {
      setCodeLoading(false);
    }
  }, []);

  // Check coupon code.
  const checkCouponCode = useCallback(async (couponCode) => {
    try {
      setCodeLoading(true);

      return await checkCouponCodeApi(couponCode);
    } finally {
      setCodeLoading(false);
    }
  }, []);

  // Create coupon and refresh list and summary.
const createCoupon = useCallback(async (payload) => {
  try {
    setFormLoading(true);

    const response = await createCouponApi(payload);

    await Promise.all([
      fetchCoupons(),
      fetchCouponSummary(),
    ]);

    return response;
  } catch (error) {
    console.error("Create Coupon Error:", error);
    throw error;
  } finally {
    setFormLoading(false);
  }
}, [fetchCoupons, fetchCouponSummary]);

  // Initial API calls.
  useEffect(() => {
    fetchCoupons().catch(() => {});
    fetchCouponSummary().catch(() => {});
  }, [fetchCoupons, fetchCouponSummary]);

  return {
    coupons,
    summary,

    couponsLoading,
    summaryLoading,
    codeLoading,
    formLoading,

    fetchCoupons,
    fetchCouponSummary,

    generateCouponCode,
    checkCouponCode,
    createCoupon,
  };
};