import { useCallback, useEffect, useMemo, useState } from "react";
import { getCampaignPerformanceApi, getOfferAnalyticsSummaryApi } from "@/API/adminApi";
import { mapCampaign , buildMetrics,
  getCurrentMonthRange,
  getErrorMessage,} from "../Helpers/OffersHelpers/analyticsHelpers";

export default function useAnalytics(initialRange) {
  const [range, setRange] = useState(
    () => initialRange || getCurrentMonthRange()
  );
  const [summary, setSummary] = useState(null);
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const params = { from: range.from, until: range.until };

    async function load() {
      setLoading(true);
      setError("");
      try {
        const [summaryRes, campaignRes] = await Promise.all([
          getOfferAnalyticsSummaryApi(params, { signal: controller.signal }),
          getCampaignPerformanceApi(params, { signal: controller.signal }),
        ]);

        setSummary(summaryRes?.data ?? null);
        setCampaigns((campaignRes?.data ?? []).map(mapCampaign));
      } catch (err) {
        if (controller.signal.aborted || err?.code === "ERR_CANCELED") return;
        setError(getErrorMessage(err));
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    load();
    return () => controller.abort();
  }, [range.from, range.until, reloadKey]);

  const metrics = useMemo(() => buildMetrics(summary), [summary]);
  const refetch = useCallback(() => setReloadKey((k) => k + 1), []);

  return { metrics, summary, campaigns, range, setRange, loading, error, refetch };
}