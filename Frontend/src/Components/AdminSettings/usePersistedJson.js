import { useCallback, useState } from "react";

export const ADMIN_USERS_STORAGE_KEY = "luxonecs-admin-users";
export const ADMIN_ROLES_STORAGE_KEY = "luxonecs-admin-roles";
export const ROLE_PERMISSIONS_STORAGE_KEY = "luxonecs-role-permissions";
export const COMMISSION_STORAGE_KEY = "luxonecs-commission-settings";

export default function usePersistedJson(storageKey, initialValue) {
  const [stored, setStored] = useState(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      return {
        value: saved === null ? initialValue : JSON.parse(saved),
        error: "",
      };
    } catch (error) {
      const detail = error instanceof Error ? error.message : "Unknown storage error";
      return {
        value: initialValue,
        error: `Could not load saved data: ${detail}`,
      };
    }
  });

  const update = useCallback((nextValue) => {
    const next = typeof nextValue === "function" ? nextValue(stored.value) : nextValue;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
      setStored({ value: next, error: "" });
      return true;
    } catch (error) {
      const detail = error instanceof Error ? error.message : "Unknown storage error";
      setStored((current) => ({
        ...current,
        error: `Could not save changes: ${detail}`,
      }));
      return false;
    }
  }, [storageKey, stored.value]);

  return [stored.value, update, stored.error];
}
