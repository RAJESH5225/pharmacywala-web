"use client";

import { useMemo } from "react";
import { usePortal } from "./portal-store";

/** Returns the signed-in store manager's assigned store and scoped orders/low-stock metrics. */
export function useStoreScope() {
  const { session, stores, orders, medicines } = usePortal();

  const activeStore = useMemo(() => {
    const id = session?.storeId ?? stores[0]?.id;
    return stores.find((s) => s.id === id) ?? stores[0];
  }, [session, stores]);

  const storeOrders = useMemo(
    () => orders.filter((o) => o.storeId === activeStore?.id),
    [orders, activeStore]
  );

  const activeOrdersCount = useMemo(
    () =>
      storeOrders.filter(
        (o) => o.status !== "delivered" && o.status !== "cancelled"
      ).length,
    [storeOrders]
  );

  const pendingRxCount = useMemo(
    () => storeOrders.filter((o) => o.status === "pending_rx").length,
    [storeOrders]
  );

  const lowStockCount = useMemo(
    () =>
      medicines.filter(
        (m) =>
          (m.stockByStore[activeStore?.id ?? ""] ?? 0) <= m.lowStockThreshold
      ).length,
    [medicines, activeStore]
  );

  return {
    activeStore,
    storeOrders,
    activeOrdersCount,
    pendingRxCount,
    lowStockCount,
  };
}
