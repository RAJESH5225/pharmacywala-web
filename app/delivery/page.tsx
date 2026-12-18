"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Lock,
  MapPin,
  Navigation,
  Package,
  Phone,
  Power,
  Store,
  Truck,
  Wallet,
} from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { usePortal } from "@/lib/portal-store";
import { OrderStatus } from "@/lib/types";

const DELIVERY_STEPS: { key: OrderStatus; shortLabel: string }[] = [
  { key: "assigned", shortLabel: "Assigned" },
  { key: "picked_up", shortLabel: "Picked Up" },
  { key: "out_for_delivery", shortLabel: "On Way" },
  { key: "delivered", shortLabel: "Delivered" },
];

function getStepIndex(status: OrderStatus): number {
  const idx = DELIVERY_STEPS.findIndex((s) => s.key === status);
  return idx === -1 ? 0 : idx;
}

function getNextStatus(
  status: OrderStatus
): { next: OrderStatus; label: string } | null {
  if (status === "assigned" || status === "packed" || status === "confirmed") {
    return { next: "picked_up", label: "Confirm Pickup from Store" };
  }
  if (status === "picked_up") {
    return { next: "out_for_delivery", label: "Start Delivery" };
  }
  if (status === "out_for_delivery") {
    return { next: "delivered", label: "Mark as Delivered" };
  }
  return null;
}

export default function DeliveryPortalPage() {
  const {
    session,
    staff,
    stores,
    orders,
    codSettlements,
    updateOrderStatus,
    confirmCodCollection,
    submitCodSettlement,
    toggleRiderOnline,
  } = usePortal();

  const riders = useMemo(
    () => staff.filter((s) => s.role === "delivery" && s.active),
    [staff]
  );

  const isRiderSession = session?.role === "delivery";
  const [ownerSelectedRiderId, setOwnerSelectedRiderId] = useState(
    riders[0]?.id ?? "rider-1"
  );

  const activeRiderId = isRiderSession
    ? session?.staffId ?? riders[0]?.id ?? "rider-1"
    : ownerSelectedRiderId;

  const activeRider =
    riders.find((r) => r.id === activeRiderId) ?? riders[0];

  const [tab, setTab] = useState<"active" | "completed">("active");

  const {
    activeDeliveries,
    completedDeliveries,
    codCollectedTotal,
    unsettledCodAmount,
    unsettledStoreId,
    riderSettlements,
  } = useMemo(() => {
    const assigned = orders.filter(
      (o) => o.assignedRiderId === activeRider?.id
    );
    const active = assigned.filter(
      (o) => o.status !== "delivered" && o.status !== "cancelled"
    );
    const completed = assigned.filter((o) => o.status === "delivered");
    const codTotal = assigned
      .filter((o) => o.paymentMethod === "cod" && o.codCollected)
      .reduce((sum, o) => sum + o.totalAmount, 0);

    const settledOrderIds = new Set(
      codSettlements.flatMap((s) => s.orderIds)
    );
    const unsettled = assigned.filter(
      (o) =>
        o.paymentMethod === "cod" &&
        o.codCollected &&
        !settledOrderIds.has(o.id)
    );
    const unsettledTotal = unsettled.reduce((sum, o) => sum + o.totalAmount, 0);
    const storeId =
      unsettled[0]?.storeId ?? activeRider?.storeId ?? stores[0]?.id ?? "store-1";
    const settlements = codSettlements.filter(
      (s) => s.riderId === activeRider?.id
    );

    return {
      activeDeliveries: active,
      completedDeliveries: completed,
      codCollectedTotal: codTotal,
      unsettledCodAmount: unsettledTotal,
      unsettledStoreId: storeId,
      riderSettlements: settlements,
    };
  }, [orders, activeRider, codSettlements, stores]);

  const displayedOrders =
    tab === "active" ? activeDeliveries : completedDeliveries;

  return (
    <PortalShell
      title="Delivery Partner"
      subtitle="Mobile Route, Calls & COD Verification"
      allowedRoles={["owner", "delivery"]}
    >
      <div className="max-w-md mx-auto space-y-4 pb-24 sm:pb-8">
        {/* Rider Profile & Online/Offline Toggle */}
        <div className="bg-[#FFFDF5] rounded-3xl border border-[#EAE1C5] p-4 flex items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-12 w-12 rounded-2xl bg-[#B88A32] text-white flex items-center justify-center shrink-0">
              <Truck className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] text-[#716957] flex items-center gap-1">
                {isRiderSession && <Lock className="w-3 h-3 text-[#716957]" />}
                {isRiderSession ? "Rider Profile" : "Rider View"}
              </p>
              {isRiderSession ? (
                <p className="font-bold text-sm text-[#302B20] truncate">
                  {activeRider?.name}
                </p>
              ) : (
                <select
                  value={activeRider?.id}
                  onChange={(e) => setOwnerSelectedRiderId(e.target.value)}
                  className="font-bold text-sm text-[#302B20] bg-transparent focus:outline-none cursor-pointer max-w-full"
                >
                  {riders.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              )}
              <p className="text-[11px] text-[#716957] truncate">
                {activeRider?.phone}
              </p>
            </div>
          </div>

          {activeRider && (
            <button
              type="button"
              onClick={() => toggleRiderOnline(activeRider.id)}
              className={`min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition active:scale-95 cursor-pointer shrink-0 ${
                activeRider.isOnline
                  ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                  : "bg-[#FAF5DC] text-[#716957] border border-[#EAE1C5]"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  activeRider.isOnline ? "bg-emerald-600 animate-pulse" : "bg-[#716957]"
                }`}
              />
              <Power className="w-3.5 h-3.5" />
              {activeRider.isOnline ? "Online" : "Offline"}
            </button>
          )}
        </div>

        {/* Daily Delivery Stats */}
        <div className="grid grid-cols-3 gap-2.5 text-center">
          <div className="bg-[#FFFDF5] rounded-2xl border border-[#EAE1C5] p-3">
            <span className="text-[11px] text-[#716957] block">Active</span>
            <span className="text-xl font-bold text-[#302B20] tabular-nums">
              {activeDeliveries.length}
            </span>
          </div>
          <div className="bg-[#FFFDF5] rounded-2xl border border-[#EAE1C5] p-3">
            <span className="text-[11px] text-[#716957] block">Completed</span>
            <span className="text-xl font-bold text-[#B88A32] tabular-nums">
              {completedDeliveries.length}
            </span>
          </div>
          <div className="bg-[#FFFDF5] rounded-2xl border border-[#EAE1C5] p-3">
            <span className="text-[11px] text-[#716957] block">
              COD Collected
            </span>
            <span className="text-xl font-bold text-[#302B20] tabular-nums">
              ₹{codCollectedTotal}
            </span>
          </div>
        </div>

        {/* COD Settlement Handover Card */}
        {(unsettledCodAmount > 0 || riderSettlements.length > 0) && (
          <div className="bg-[#FFFDF5] rounded-3xl border border-[#EAE1C5] p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-xs font-bold text-[#302B20] flex items-center gap-1.5">
                  <Wallet className="w-4 h-4 text-[#B88A32]" />
                  COD Cash Settlement
                </span>
                <p className="text-[11px] text-[#716957]">
                  {unsettledCodAmount > 0
                    ? `₹${unsettledCodAmount} cash in hand ready to submit`
                    : "All collected COD cash submitted"}
                </p>
              </div>
              {unsettledCodAmount > 0 && activeRider && (
                <button
                  type="button"
                  onClick={() =>
                    submitCodSettlement(activeRider.id, unsettledStoreId)
                  }
                  className="px-3.5 py-2 rounded-xl bg-[#B88A32] text-white text-xs font-bold hover:opacity-95 cursor-pointer"
                >
                  Submit ₹{unsettledCodAmount} to Store
                </button>
              )}
            </div>

            {riderSettlements.slice(0, 3).map((st) => (
              <div
                key={st.id}
                className="rounded-xl bg-[#FAF5DC] border border-[#EAE1C5] px-3 py-2 flex items-center justify-between text-[11px]"
              >
                <span className="text-[#302B20] font-semibold">
                  ₹{st.amount} ({st.orderNumbers.join(", ")})
                </span>
                <span
                  className={`font-bold ${
                    st.status === "settled"
                      ? "text-emerald-700"
                      : "text-[#B88A32]"
                  }`}
                >
                  {st.status === "settled"
                    ? `Settled (${st.settledAt})`
                    : "Pending Store Verify"}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Delivery Cards */}
        {displayedOrders.length === 0 ? (
          <div className="bg-[#FFFDF5] rounded-3xl border border-[#EAE1C5] p-10 text-center text-sm text-[#716957]">
            {tab === "active"
              ? "No active deliveries assigned right now."
              : "No completed deliveries yet today."}
          </div>
        ) : (
          displayedOrders.map((order) => {
            const store = stores.find((s) => s.id === order.storeId);
            const action = getNextStatus(order.status);
            const stepIdx = getStepIndex(order.status);
            const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              `${order.street}, ${order.pincode}, Jaipur, India`
            )}`;

            return (
              <div
                key={order.id}
                className="bg-[#FFFDF5] rounded-3xl border border-[#EAE1C5] p-4 sm:p-5 space-y-4 shadow-xs"
              >
                {/* Header: Order # + Payment Pill */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-[#B88A32]">
                      {order.orderNumber} · {order.distanceKm} km
                    </span>
                    <h3 className="text-base font-bold text-[#302B20] mt-0.5 truncate">
                      {order.customerName}
                    </h3>
                    <p className="text-xs text-[#716957]">
                      {order.customerPhone}
                    </p>
                  </div>

                  {order.paymentMethod === "cod" ? (
                    order.codCollected ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-100 border border-emerald-200 text-xs font-bold text-emerald-800 shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        COD ₹{order.totalAmount}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-amber-100 border border-amber-300 text-xs font-bold text-amber-900 shrink-0">
                        <Wallet className="w-3.5 h-3.5" />
                        Collect ₹{order.totalAmount}
                      </span>
                    )
                  ) : (
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FAF5DC] border border-[#EAE1C5] text-xs font-bold text-[#302B20] shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#B88A32]" />
                      Paid ₹{order.totalAmount}
                    </span>
                  )}
                </div>

                {/* 4-Step Delivery Progress Bar */}
                <div className="grid grid-cols-4 gap-1.5 pt-1">
                  {DELIVERY_STEPS.map((step, i) => {
                    const done = i <= stepIdx;
                    return (
                      <div key={step.key} className="text-center">
                        <div
                          className={`h-1.5 rounded-full mb-1 ${
                            done ? "bg-[#B88A32]" : "bg-[#EAE1C5]"
                          }`}
                        />
                        <span
                          className={`text-[10px] font-semibold ${
                            done ? "text-[#302B20]" : "text-[#716957]"
                          }`}
                        >
                          {step.shortLabel}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Bag Items Summary */}
                <div className="rounded-2xl bg-[#FAF5DC]/70 border border-[#EAE1C5] px-3.5 py-2.5 text-xs flex items-start gap-2">
                  <Package className="w-4 h-4 text-[#B88A32] shrink-0 mt-0.5" />
                  <div className="min-w-0 text-[#716957]">
                    <span className="font-semibold text-[#302B20]">
                      {order.items.length}{" "}
                      {order.items.length === 1 ? "item" : "items"}:{" "}
                    </span>
                    <span className="break-words">
                      {order.items.map((it) => it.name).join(", ")}
                    </span>
                  </div>
                </div>

                {/* Pickup & Drop Addresses */}
                <div className="space-y-2 text-xs">
                  <div className="rounded-2xl bg-[#FAF5DC] border border-[#EAE1C5] p-3 text-[#716957] flex items-start gap-2">
                    <Store className="w-4 h-4 text-[#B88A32] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <span className="font-bold text-[#302B20] block">
                        Pickup: {store?.name} ({store?.code})
                      </span>
                      <span className="break-words">
                        {store?.street}, PIN {store?.pincode}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#FAF5DC]/60 border border-[#EAE1C5] p-3 text-[#716957] flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-[#B88A32] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <span className="font-bold text-[#302B20] block">
                        Drop ({order.locationType})
                      </span>
                      <span className="break-words">
                        {order.street}, PIN {order.pincode}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Timestamps for Completed History */}
                {order.status === "delivered" && (
                  <div className="flex flex-wrap gap-3 text-[11px] text-[#716957]">
                    {order.deliveredAt && (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        Delivered at {order.deliveredAt}
                      </span>
                    )}
                    {order.codCollectedAt && (
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                        <Wallet className="w-3.5 h-3.5" />
                        COD verified at {order.codCollectedAt}
                      </span>
                    )}
                  </div>
                )}

                {/* Large Mobile Tap Targets */}
                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={`tel:${order.customerPhone.replace(/\s+/g, "")}`}
                    className="min-h-[48px] rounded-2xl bg-[#FAF5DC] border border-[#EAE1C5] active:scale-[0.98] text-[#302B20] font-semibold text-xs flex items-center justify-center gap-2 transition select-none"
                  >
                    <Phone className="w-4 h-4 text-[#B88A32]" />
                    Call Customer
                  </a>
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="min-h-[48px] rounded-2xl bg-[#FAF5DC] border border-[#EAE1C5] active:scale-[0.98] text-[#302B20] font-semibold text-xs flex items-center justify-center gap-2 transition select-none"
                  >
                    <Navigation className="w-4 h-4 text-[#B88A32]" />
                    Google Maps
                  </a>
                </div>

                {/* Explicit Separate COD Confirmation Button */}
                {order.paymentMethod === "cod" && !order.codCollected && (
                  <button
                    type="button"
                    onClick={() => confirmCodCollection(order.id)}
                    className="w-full min-h-[48px] rounded-2xl bg-amber-100 active:scale-[0.98] border border-amber-300 text-amber-950 font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer select-none"
                  >
                    <Wallet className="w-4 h-4" />
                    Confirm COD Collection (₹{order.totalAmount})
                  </button>
                )}

                {/* Order Delivery Status Progression */}
                {action && (
                  <button
                    type="button"
                    onClick={() => updateOrderStatus(order.id, action.next)}
                    className="w-full min-h-[54px] rounded-2xl bg-[#B88A32] active:scale-[0.98] text-white font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer select-none"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {action.label}
                  </button>
                )}
              </div>
            );
          })
        )}

        {/* Sticky Mobile Bottom Tab Bar (Active vs History) */}
        <div className="fixed bottom-0 inset-x-0 z-30 bg-[#FFFDF5]/95 backdrop-blur border-t border-[#EAE1C5] p-2.5 sm:static sm:bg-transparent sm:border-0 sm:p-0">
          <div className="max-w-md mx-auto grid grid-cols-2 gap-2 bg-[#FFFDF5] border border-[#EAE1C5] p-1 rounded-2xl">
            <button
              type="button"
              onClick={() => setTab("active")}
              className={`min-h-[44px] rounded-xl text-xs font-bold transition cursor-pointer ${
                tab === "active"
                  ? "bg-[#B88A32] text-white"
                  : "text-[#716957]"
              }`}
            >
              Active ({activeDeliveries.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("completed")}
              className={`min-h-[44px] rounded-xl text-xs font-bold transition cursor-pointer ${
                tab === "completed"
                  ? "bg-[#B88A32] text-white"
                  : "text-[#716957]"
              }`}
            >
              History ({completedDeliveries.length})
            </button>
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
