import { useEffect, useState } from "react";
import { useMonitorStore } from "../../../store/monitorStore";
import { useCombinedTables } from "../../../store/useCombinedTables";

function ItemCard({ title, items, onServe, onRemove, servingId }) {
  return (
    <div className="rounded-2xl ring-1 ring-slate-200 bg-white">
      <div className="border-b border-slate-100 px-5 py-3">
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      </div>

      {items.length === 0 ? (
        <div className="px-5 py-4 text-sm text-slate-500">No items</div>
      ) : (
        <div className="divide-y divide-slate-100">
          {items.map((it) => (
            <div key={it.OrderItemId} className="px-5 py-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900">
                    {it.ItemName}
                  </p>

                  <div className="mt-1 flex flex-wrap gap-2 text-xs text-slate-600">
                    <span className="rounded-full bg-slate-100 px-2 py-1">
                      Qty: {it.Quantity}
                    </span>

                    <span
                      className={[
                        "rounded-full px-2 py-1 text-xs",
                        it.ItemStatus === "KCancelled"
                          ? "bg-red-100 text-red-700 ring-1 ring-red-200"
                          : "bg-slate-100 text-slate-700",
                      ].join(" ")}
                    >
                      {it.ItemStatus}
                    </span>
                  </div>

                  {it.Note ? (
                    <p className="mt-2 text-xs text-slate-500">
                      Note: {it.Note}
                    </p>
                  ) : null}
                </div>

                {it.ItemStatus === "KCancelled" ? (
                  <button
                    onClick={() => onRemove(it.OrderItemId)}
                    className="rounded-xl px-4 py-2 text-sm font-medium transition bg-red-600 text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-300"
                  >
                    Remove
                  </button>
                ) : (
                  <button
                    onClick={() => onServe(it.OrderItemId)}
                    disabled={servingId === it.OrderItemId}
                    className={[
                      "rounded-xl px-4 py-2 text-sm font-medium transition",
                      "focus:outline-none focus:ring-2 focus:ring-slate-400",
                      servingId === it.OrderItemId
                        ? "bg-slate-200 text-slate-600 cursor-not-allowed"
                        : "bg-slate-900 text-white hover:bg-slate-800",
                    ].join(" ")}
                  >
                    {servingId === it.OrderItemId
                      ? "Serving..."
                      : "Mark Served"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function CombinedPrepMonitor() {
  const startPolling = useMonitorStore((s) => s.startPolling);
  const stopPolling = useMonitorStore((s) => s.stopPolling);
  const serveItem = useMonitorStore((s) => s.serveItem);
  const hideItem = useMonitorStore((s) => s.hideItem);

  const [servingId, setServingId] = useState(null);
  const [actionErr, setActionErr] = useState("");

  useEffect(() => {
    startPolling("Kitchen", "Pending", 3000);
    startPolling("Grocery", "Pending", 3000);
    startPolling("Kitchen", "KCancelled", 3000);
    startPolling("Grocery", "KCancelled", 3000);

    return () => {
      stopPolling("Kitchen", "Pending");
      stopPolling("Grocery", "Pending");
      stopPolling("Kitchen", "KCancelled");
      stopPolling("Grocery", "KCancelled");
    };
  }, []);

  const { tables, loading, err } = useCombinedTables({
    kitchenStatuses: ["Pending", "KCancelled"],
    groceryStatuses: ["Pending", "KCancelled"],
  });

  const onServe = async (id) => {
    try {
      setActionErr("");
      setServingId(id);
      await serveItem(id);
    } catch (e) {
      setActionErr(e.message || "Serve failed");
    } finally {
      setServingId(null);
    }
  };

  const onRemove = (id) => {
    hideItem(id);
  };

  return (
    <div>
      <div className="mb-4">
        <h1 className="text-xl font-semibold text-slate-900">
          Prep Monitor (Kitchen + Grocery)
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Grouped by table (Open accounts only)
        </p>
      </div>

      {actionErr ? (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {actionErr}
        </div>
      ) : null}

      {loading ? (
        <p className="text-sm text-slate-600">Loading...</p>
      ) : err ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {err}
        </div>
      ) : tables.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center">
          <p className="text-sm text-slate-600">No items.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {tables.map((t) => (
            <div
              key={t.TableId ?? t.TableName}
              className="rounded-2xl bg-white ring-1 ring-slate-200"
            >
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Table {t.TableName}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Kitchen: {t.KitchenItems.length} • Grocery:{" "}
                    {t.GroceryItems.length}
                  </p>
                </div>
              </div>

              <div className="grid gap-4 p-4 md:grid-cols-2">
                <ItemCard
                  title="Kitchen"
                  items={t.KitchenItems}
                  onServe={onServe}
                  onRemove={onRemove}
                  servingId={servingId}
                />
                <ItemCard
                  title="Grocery"
                  items={t.GroceryItems}
                  onServe={onServe}
                  onRemove={onRemove}
                  servingId={servingId}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
