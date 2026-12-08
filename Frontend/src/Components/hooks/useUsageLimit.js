import { useCallback, useState } from "react";

import {
  getApiErrorMessage,
  getUsagePromoCodePayload,
} from "@/Components/Helpers/OffersHelpers/usageLimitHelpers";

import { USAGE_SUCCESS_MESSAGE } from "@/Components/Constants/usageLimitConstants";
import { createPromoCodeApi } from "@/API/adminApi";

const NO_FEEDBACK = { type: "", message: "" };

export default function useUsageLimit() {
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(NO_FEEDBACK);

  const clearFeedback = useCallback(() => setFeedback(NO_FEEDBACK), []);

  const createUsageCoupon = useCallback(async (formData) => {
    setSaving(true);
    setFeedback(NO_FEEDBACK);

    try {
      const response = await createPromoCodeApi(
        getUsagePromoCodePayload(formData)
      );

      setFeedback({
        type: "success",
        message: response?.message || USAGE_SUCCESS_MESSAGE,
      });

      return true;
    } catch (error) {
      setFeedback({
        type: "error",
        message: getApiErrorMessage(error),
      });

      return false;
    } finally {
      setSaving(false);
    }
  }, []);

  return { saving, feedback, clearFeedback, createUsageCoupon };
}