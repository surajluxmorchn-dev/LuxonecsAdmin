import { useCallback, useEffect, useRef, useState } from "react";


import {
  buildPromoCodeFilterParams,
  getPromoCodeList,
  getPromoCodeSummary,
  mapPromoCodes,
} from "@/Components/Helpers/OffersHelpers/promoCodeHelpers";

import {
  DEFAULT_PROMO_PAGE,
  DEFAULT_PROMO_PAGE_SIZE,
} from "@/Components/Constants/promoCodeConstants";
import { createPromoCodeApi, getAllPromoCodesApi, getPromoCodeSummaryApi } from "@/API/adminApi";

const EMPTY_SUMMARY = {
  totalPromoCodes: 0,
  activeCodes: 0,
  inactiveCodes: 0,
  totalRedemptions: 0,
};


const INITIAL_FILTERS = {
  search: "",
  promoCampaignType: "ALL",
  status: "ALL",
  startDate: "",
  endDate: "",
};


const getErrorMessage = (error, fallback) => {
  const data = error?.response?.data;

  if (data?.errors && Object.keys(data.errors).length > 0) {
    return Object.entries(data.errors)
      .map(([field, message]) => `${field}: ${message}`)
      .join(" | ");
  }

  return data?.message || error?.message || fallback;
};

export default function usePromoCodes() {
  const [promoCodes, setPromoCodes] = useState([]);
  const [summary, setSummary] = useState(EMPTY_SUMMARY);
  const [filters, setFiltersState] = useState(INITIAL_FILTERS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const requestId = useRef(0);

 const setFilters = useCallback((next) => {
  setFiltersState((prev) => {
    const updated = {
      ...prev,
      ...next,
    };

    const unchanged =
      prev.search === updated.search &&
      prev.promoCampaignType === updated.promoCampaignType &&
      prev.status === updated.status &&
      prev.startDate === updated.startDate &&
      prev.endDate === updated.endDate;

    return unchanged ? prev : updated;
  });
}, []);

  const fetchPromoCodes = useCallback(async () => {
    const id = ++requestId.current;

  console.log("Filters before API:", filters);

const params = buildPromoCodeFilterParams({
  search: filters.search,
  status: filters.status,
  promoCampaignType: filters.promoCampaignType,
  startDate: filters.startDate,
  endDate: filters.endDate,
  page: DEFAULT_PROMO_PAGE,
  size: DEFAULT_PROMO_PAGE_SIZE,
});

console.log("Final API Params:", params);

const response = await getAllPromoCodesApi(params);

    if (id !== requestId.current) return;

    setPromoCodes(mapPromoCodes(getPromoCodeList(response)));
  }, [filters]);

  const fetchSummary = useCallback(async () => {
    const response = await getPromoCodeSummaryApi();

    setSummary({
      ...EMPTY_SUMMARY,
      ...getPromoCodeSummary(response),
    });
  }, []);

 useEffect(() => {
  let cancelled = false;

  const loadPromoCodes = async () => {
    setLoading(true);
    setError("");

    try {
      await fetchPromoCodes();
    } catch (err) {
      if (!cancelled) {
        setError(
          getErrorMessage(err, "Unable to load promo codes.")
        );
      }
    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  };

  loadPromoCodes();

  return () => {
    cancelled = true;
  };
}, [fetchPromoCodes]);

  // Summary: once on mount.
  useEffect(() => {
    fetchSummary().catch((err) =>
      setError(getErrorMessage(err, "Unable to load promo code summary."))
    );
  }, [fetchSummary]);

  // Throws on failure so the form can show the error message.
  const createPromoCode = useCallback(
    async (payload) => {
      setSaving(true);

      try {
        const response = await createPromoCodeApi(payload);

        await Promise.allSettled([fetchPromoCodes(), fetchSummary()]);

        return response;
      } finally {
        setSaving(false);
      }
    },
    [fetchPromoCodes, fetchSummary]
  );

  return {
    promoCodes,
    summary,
    loading,
    saving,
    error,
    createPromoCode,
    setFilters,
  };
}