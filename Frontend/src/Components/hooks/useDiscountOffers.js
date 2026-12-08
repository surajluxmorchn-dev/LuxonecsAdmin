import { useCallback, useEffect, useState } from "react";

import {
  getAllOffers,
  getOfferSummary,
  createOfferApi,
} from "@/API/adminApi";

import {
  getOfferList,
  getOfferPageInfo,
  formatOffer,
} from "@/Components/Helpers/OffersHelpers/discountOfferHelpers";

import { initialOfferSummary } from "@/Components/Constants/discountOfferConstants";

export const useDiscountOffers = () => {
  const [offers, setOffers] = useState([]);
  const [summary, setSummary] = useState(initialOfferSummary);
  const [pageInfo, setPageInfo] = useState({
    page: 0,
    size: 10,
    totalElements: 0,
    totalPages: 0,
    first: true,
    last: true,
    hasNext: false,
    hasPrevious: false,
  });

  const [offersLoading, setOffersLoading] = useState(false);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [formLoading, setFormLoading] = useState(false);

  const fetchOffers = useCallback(async (params = {}) => {
    try {
      setOffersLoading(true);

      const response = await getAllOffers(params);
      const rawOffers = getOfferList(response);

      setOffers(rawOffers.map(formatOffer));
      setPageInfo(getOfferPageInfo(response));

      return rawOffers;
    } catch (error) {
      console.error("Get Discount Offers Error:", error);
      throw error;
    } finally {
      setOffersLoading(false);
    }
  }, []);

  const fetchOfferSummary = useCallback(async () => {
    try {
      setSummaryLoading(true);

      const response = await getOfferSummary();
      const summaryData = response?.data ?? response?.summary ?? response ?? {};

      setSummary({
        ...initialOfferSummary,
        ...summaryData,
      });

      return summaryData;
    } catch (error) {
      console.error("Get Discount Offer Summary Error:", error);
      throw error;
    } finally {
      setSummaryLoading(false);
    }
  }, []);

  const createOffer = useCallback(async (payload, adminId) => {
    try {
      setFormLoading(true);

      const response = await createOfferApi(payload, adminId);

      await Promise.all([
        fetchOffers({ page: 0, size: pageInfo.size, sortBy: "createdAt", sortDirection: "DESC" }),
        fetchOfferSummary(),
      ]);

      return response;
    } finally {
      setFormLoading(false);
    }
  }, [fetchOffers, fetchOfferSummary, pageInfo.size]);

  useEffect(() => {
    fetchOffers({ page: 0, size: 10, sortBy: "createdAt", sortDirection: "DESC" }).catch(() => {});
    fetchOfferSummary().catch(() => {});
  }, [fetchOffers, fetchOfferSummary]);

  return {
    offers,
    summary,
    pageInfo,
    offersLoading,
    summaryLoading,
    formLoading,
    fetchOffers,
    fetchOfferSummary,
    createOffer,
  };
};
