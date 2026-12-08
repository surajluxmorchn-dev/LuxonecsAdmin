// src/Components/hooks/useValidity.js
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  updateOfferApi,
  deleteOfferApi,
  updateCouponApi,
  deleteCouponApi,
} from "@/API/adminApi";

import { useDiscountOffers } from "@/Components/hooks/useDiscountOffers";
import { useCoupons } from "@/Components/hooks/useCoupons";

import {
  ALL_STATUS,
  ALL_TYPES,
  OFFER_QUERY_DEFAULTS,
  SEARCH_DEBOUNCE_MS,
  TAB_COUPONS,
  TAB_OFFERS,
} from "@/Components/Constants/validityConstants";

import {
  buildFilterParams,
  buildUpdatePayload,
  getErrorMessage,
  toRow,
} from "@/Components/Helpers/OffersHelpers/validityHelpers";

import { DEFAULT_ROWS_PER_PAGE } from "@/UIComponents/Pagination.jsx";

export const useValidity = () => {
  const {
    offers,
    pageInfo,
    offersLoading,
    fetchOffers,
    fetchOfferSummary,
  } = useDiscountOffers();

  const { coupons, couponsLoading, fetchCoupons, fetchCouponSummary } =
    useCoupons();

  const [tab, setTab] = useState(TAB_OFFERS);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState(ALL_STATUS);
  const [discountType, setDiscountType] = useState(ALL_TYPES);
  const [couponPage, setCouponPage] = useState(1);

  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [notice, setNotice] = useState(null); // { type: "success" | "error", text }

  const isOffers = tab === TAB_OFFERS;
  const loading = isOffers ? offersLoading : couponsLoading;
  const rowsPerPage = DEFAULT_ROWS_PER_PAGE;

  const filterParams = useMemo(
    () => buildFilterParams({ search: debouncedSearch, status, discountType }),
    [debouncedSearch, status, discountType]
  );

  // Debounce the search box
  useEffect(() => {
    const timer = setTimeout(
      () => setDebouncedSearch(search),
      SEARCH_DEBOUNCE_MS
    );
    return () => clearTimeout(timer);
  }, [search]);

  // Fetch the offers page the current filters point to
  const loadOffers = useCallback(
    (page = 0) =>
      fetchOffers({
        ...OFFER_QUERY_DEFAULTS,
        size: pageInfo.size || OFFER_QUERY_DEFAULTS.size,
        page,
        ...filterParams,
      }),
    [fetchOffers, pageInfo.size, filterParams]
  );

  // Refetch when tab / search / status / type changes
  // (the hooks already load the first page on mount, so skip the first run)
  const isFirstRun = useRef(true);

  useEffect(() => {
    if (isFirstRun.current) {
      isFirstRun.current = false;
      return;
    }

    if (isOffers) {
      loadOffers(0).catch(() => {});
    } else {
      setCouponPage(1);
      fetchCoupons(filterParams).catch(() => {});
    }
    // loadOffers depends on pageInfo.size; we only want filter/tab changes to refetch
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, filterParams]);

  const rows = useMemo(
    () =>
      isOffers
        ? offers.map((item) => toRow(item, TAB_OFFERS))
        : coupons.map((item) => toRow(item, TAB_COUPONS)),
    [isOffers, offers, coupons]
  );

  /* ---------------- pagination ---------------- */
  // Offers: server paginated. Coupons: full list, paginated here.
  let paginatedRows;
  let currentPage;
  let totalItems;
  let pageSize;

  if (isOffers) {
    paginatedRows = rows;
    currentPage = (pageInfo.page ?? 0) + 1;
    totalItems = pageInfo.totalElements ?? rows.length;
    pageSize = pageInfo.size || rowsPerPage;
  } else {
    const totalPages = Math.max(1, Math.ceil(rows.length / rowsPerPage));
    currentPage = Math.min(couponPage, totalPages);
    paginatedRows = rows.slice(
      (currentPage - 1) * rowsPerPage,
      currentPage * rowsPerPage
    );
    totalItems = rows.length;
    pageSize = rowsPerPage;
  }

  const handlePageChange = useCallback(
    (nextPage) => {
      if (isOffers) {
        loadOffers(nextPage - 1).catch(() => {});
      } else {
        setCouponPage(nextPage);
      }
    },
    [isOffers, loadOffers]
  );

  const selectTab = useCallback(
    (value) => {
      if (value === tab) return;
      setTab(value);
      setCouponPage(1);
      setSearch("");
      setDebouncedSearch("");
      setStatus(ALL_STATUS);
      setDiscountType(ALL_TYPES);
      setNotice(null);
    },
    [tab]
  );

  /* ---------------- edit / delete ---------------- */

  // Reload the current tab (and its summary) after a change
  const reload = useCallback(
    async (offerPage) => {
      if (isOffers) {
        await Promise.all([loadOffers(offerPage), fetchOfferSummary()]);
      } else {
        await Promise.all([fetchCoupons(filterParams), fetchCouponSummary()]);
      }
    },
    [
      isOffers,
      loadOffers,
      fetchOfferSummary,
      fetchCoupons,
      fetchCouponSummary,
      filterParams,
    ]
  );

  // PUT - throws on failure so the edit form can show the error
  const updateItem = useCallback(
    async (row, form) => {
      setSaving(true);
      setNotice(null);

      try {
        const payload = buildUpdatePayload(row.kind, form, row.raw);

        if (row.kind === TAB_OFFERS) {
          await updateOfferApi(row.id, payload);
        } else {
          await updateCouponApi(row.id, payload);
        }

        await reload(pageInfo.page ?? 0);
        const singular = row.kind.slice(0, -1);
        setNotice({
          type: "success",
          title: `${singular} Updated`,
          text: `"${row.title}" has been updated successfully.`,
        });
      } catch (error) {
        throw new Error(getErrorMessage(error, "Update failed."));
      } finally {
        setSaving(false);
      }
    },
    [reload, pageInfo.page]
  );

  // DELETE
  const deleteItem = useCallback(
    async (row) => {
      setDeletingId(row.id);
      setNotice(null);

      try {
        if (row.kind === TAB_OFFERS) {
          await deleteOfferApi(row.id);
        } else {
          await deleteCouponApi(row.id);
        }

        // If that was the last row on a later page, step back one page
        const currentOfferPage = pageInfo.page ?? 0;
        const nextOfferPage =
          rows.length === 1 && currentOfferPage > 0
            ? currentOfferPage - 1
            : currentOfferPage;

        await reload(nextOfferPage);
        const singular = row.kind.slice(0, -1);
        setNotice({
          type: "success",
          title: `${singular} Deleted`,
          text: `"${row.title}" has been deleted successfully.`,
        });
      } catch (error) {
        setNotice({
          type: "error",
          title: "Delete Failed",
          text: getErrorMessage(error, "Unable to delete. Please try again."),
        });
      } finally {
        setDeletingId(null);
      }
    },
    [reload, pageInfo.page, rows.length]
  );

  // Stable reference so the popups' auto-close timers aren't reset on every render
  const clearNotice = useCallback(() => setNotice(null), []);

  return {
    tab,
    selectTab,

    search,
    setSearch,
    status,
    setStatus,
    discountType,
    setDiscountType,

    rows: paginatedRows,
    loading,
    currentPage,
    totalItems,
    pageSize,
    handlePageChange,

    saving,
    deletingId,
    notice,
    clearNotice,
    updateItem,
    deleteItem,
  };
};