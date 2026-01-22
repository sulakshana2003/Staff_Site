// src/store/monitorStore.js
import { create } from "zustand";

const API_BASE = "http://localhost:3000";
function makeKey(section, status) {
  return `${section}__${status}`;
}

async function fetchJSON(url, options) {
  const res = await fetch(url, options);
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json?.message || "Request failed");
  return json;
}

export const useMonitorStore = create((set, get) => ({
  itemsByKey: {},

  loadingByKey: {},
  errorByKey: {},

  pollingByKey: {},

  fetchItems: async (section, status) => {
    const key = makeKey(section, status);

    set((s) => ({
      // ✅ only show loading if we have no cached data yet
      loadingByKey: {
        ...s.loadingByKey,
        [key]: s.itemsByKey[key] ? false : true,
      },
      errorByKey: { ...s.errorByKey, [key]: "" },
    }));

    try {
      const q = new URLSearchParams({ section, status });
      const url = `${API_BASE}/api/steward?${q.toString()}`;

      const json = await fetchJSON(url);
      const rawData = Array.isArray(json) ? json : [];

      const hidden = get().hiddenIds;
      const nextData = rawData.map((g) => ({
        ...g,
        Items: (g.Items || []).filter((it) => !hidden.has(it.OrderItemId)),
      }));

      set((s) => {
        const prevData = s.itemsByKey[key] || [];

        const same = JSON.stringify(prevData) === JSON.stringify(nextData);
        if (same) return s;

        return {
          ...s,
          itemsByKey: { ...s.itemsByKey, [key]: nextData },
        };
      });
    } catch (e) {
      set((s) => ({
        errorByKey: { ...s.errorByKey, [key]: e.message || "Failed" },
      }));
    } finally {
      set((s) => ({
        loadingByKey: { ...s.loadingByKey, [key]: false },
      }));
    }
  },

  startPolling: (section, status, refreshMs = 3000) => {
    const key = makeKey(section, status);
    const existing = get().pollingByKey[key];
    if (existing) return; // already polling

    // initial fetch
    get().fetchItems(section, status);

    const id = setInterval(() => {
      get().fetchItems(section, status);
    }, refreshMs);

    set((s) => ({
      pollingByKey: { ...s.pollingByKey, [key]: id },
    }));
  },

  stopPolling: (section, status) => {
    const key = makeKey(section, status);
    const id = get().pollingByKey[key];
    if (id) clearInterval(id);

    set((s) => {
      const next = { ...s.pollingByKey };
      delete next[key];
      return { pollingByKey: next };
    });
  },

  // Steward action
  // in monitorStore.js
  serveItem: async (orderItemId) => {
    const url = `${API_BASE}/api/steward/${orderItemId}/serve`;

    await fetchJSON(url, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
    });

    await Promise.all([
      get().fetchItems("Kitchen", "Pending"),
      get().fetchItems("Grocery", "Pending"),
      get().fetchItems("Kitchen", "KCancelled"),
      get().fetchItems("Grocery", "KCancelled"),
    ]);
  },
  hiddenIds: new Set(JSON.parse(localStorage.getItem("hiddenIds") || "[]")),

  hideItem: (orderItemId) => {
    set((s) => {
      const next = new Set(s.hiddenIds);
      next.add(orderItemId);
      localStorage.setItem("hiddenIds", JSON.stringify([...next]));
      return { hiddenIds: next };
    });
  },
}));
