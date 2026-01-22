/* eslint-disable react-hooks/use-memo */
// src/store/useCombinedTables.js
import { useMemo } from "react";
import { useMonitorStore } from "./monitorStore";

function key(section, status) {
  return `${section}__${status}`;
}

export function useCombinedTables({
  kitchenStatuses = ["Pending", "KCancelled"],
  groceryStatuses = ["Pending", "KCancelled"],
} = {}) {
  // ✅ IMPORTANT: only read raw objects from Zustand (stable snapshot)
  const itemsByKey = useMonitorStore((s) => s.itemsByKey);
  const loadingByKey = useMonitorStore((s) => s.loadingByKey);
  const errorByKey = useMonitorStore((s) => s.errorByKey);

  const loading =
    kitchenStatuses.some((st) => !!loadingByKey[key("Kitchen", st)]) ||
    groceryStatuses.some((st) => !!loadingByKey[key("Grocery", st)]);

  const err =
    kitchenStatuses.map((st) => errorByKey[key("Kitchen", st)]).find(Boolean) ||
    groceryStatuses.map((st) => errorByKey[key("Grocery", st)]).find(Boolean) ||
    "";

  const tables = useMemo(() => {
    const map = new Map();

    const addSection = (sectionName, statuses, bucket) => {
      for (const st of statuses) {
        const groups = itemsByKey[key(sectionName, st)] || [];
        for (const group of groups) {
          const id = group.TableId ?? group.TableName ?? "unknown";

          if (!map.has(id)) {
            map.set(id, {
              TableId: group.TableId,
              TableName: group.TableName,
              KitchenItems: [],
              GroceryItems: [],
            });
          }

          const row = map.get(id);
          row[bucket].push(...(group.Items || []));
        }
      }
    };

    addSection("Kitchen", kitchenStatuses, "KitchenItems");
    addSection("Grocery", groceryStatuses, "GroceryItems");

    // Cancelled first, then by id
    const sortFn = (a, b) => {
      const ac = a.ItemStatus === "KCancelled" ? 0 : 1;
      const bc = b.ItemStatus === "KCancelled" ? 0 : 1;
      if (ac !== bc) return ac - bc;
      return (a.OrderItemId || 0) - (b.OrderItemId || 0);
    };

    const out = Array.from(map.values()).sort((a, b) =>
      String(a.TableName || "").localeCompare(String(b.TableName || "")),
    );

    for (const t of out) {
      t.KitchenItems.sort(sortFn);
      t.GroceryItems.sort(sortFn);
    }

    return out;
  }, [
    itemsByKey,
    // ✅ make dependencies stable even if arrays are recreated
    // eslint-disable-next-line react-hooks/use-memo
    kitchenStatuses.join("|"),
    groceryStatuses.join("|"),
  ]);

  return { tables, loading, err };
}
