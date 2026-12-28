"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  History,
  Lock,
  LogOut,
  MapPin,
  Navigation,
  Package,
  Phone,
  Power,
  Truck,
  Wallet,
} from "lucide-react";
import { usePortal } from "@/lib/portal-store";
import { OrderStatus } from "@/lib/types";

const DELIVERY_STEPS: { key: OrderStatus; label: string }[] = [
  { key: "assigned", label: "Assigned" },
  { key: "picked_up", label: "Picked Up" },
  { key: "out_for_delivery", label: "On Way" },
  { key: "delivered", label: "Delivered" },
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

export default function DeliveryAppPage() {
  const router = useRouter();
  const {
    session,
    hydrated,
    logout,
    staff,
    stores,
    orders,
    codSettlements,
    updateOrderStatus,
    confirmCodCollection,
    submitCodSettlement,
    toggleRiderOnline,
  } = usePortal();

  const [activeTab, setActiveTab] = useState<"tasks" | "cash" | "history">(
    "tasks"
  );

  useEffect(() => {
    if (hydrated && !session) {
      router.replace("/login");
    }
  }, [hydrated, session, router]);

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

  const riderStore = stores.find((s) => s.id === activeRider?.storeId);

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
      unsettled[0]?.storeId ??
      activeRider?.storeId ??
      stores[0]?.id ??
      "store-1";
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

  if (!hydrated || !session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F6F2] text-sm text-[#7B8980]">
        Opening Rider App...
      </div>
    );
  }

  if (session.role !== "delivery" && session.role !== "owner") {
    return (
      <div className="min-h-screen bg-[#F4F6F2] flex items-center justify-center p-4">
        <div className="max-w-sm w-full bg-[#FFFFFF] rounded-3xl border border-[#E4E9E4] p-6 text-center space-y-4">
          <div className="h-12 w-12 rounded-2xl bg-[#F4F6F2] border border-[#E4E9E4] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6 text-[#202B26]" />
          </div>
          <h2 className="text-base font-bold text-[#202B26]">
            Rider Access Only
          </h2>
          <p className="text-xs text-[#7B8980]">
            This mobile app is restricted to Delivery Partners.
          </p>
          <Link
            href="/store"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#286653] text-[#FFFFFF] text-xs font-semibold"
          >
            Go to Store Portal
          </Link>
        </div>
      </div>
    );
  }

  const initials = (activeRider?.name ?? "R")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#F4F6F2] text-[#202B26] flex flex-col w-full max-w-md md:max-w-3xl lg:max-w-6xl mx-auto relative">
      {/* Responsive App Top Bar (Mobile App Header -> Desktop Inline Tab Bar) */}
      <header className="sticky top-0 z-30 bg-[#FFFFFF]/95 backdrop-blur border-b border-x border-[#E4E9E4] rounded-b-2xl sm:rounded-b-3xl shadow-[0_6px_20px_rgba(32,43,38,0.08)] px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative h-10 w-10 rounded-full bg-[#286653] text-[#FFFFFF] flex items-center justify-center font-bold text-xs shrink-0">
            {initials}
            <span
              className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#FFFFFF] ${
                activeRider?.isOnline ? "bg-[#E5EEE7]" : "bg-[#7B8980]"
              }`}
            />
          </div>
          <div className="min-w-0">
            {isRiderSession ? (
              <p className="text-sm font-bold text-[#202B26] truncate">
                {activeRider?.name}
              </p>
            ) : (
              <select
                value={activeRider?.id}
                onChange={(e) => setOwnerSelectedRiderId(e.target.value)}
                className="text-sm font-bold text-[#202B26] bg-transparent focus:outline-none cursor-pointer max-w-full"
              >
                {riders.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            )}
            <p className="text-[11px] text-[#7B8980] truncate">
              {riderStore?.code ?? "PW"} ·{" "}
              {activeRider?.isOnline ? "On Duty" : "Off Duty"}
            </p>
          </div>
        </div>

        {/* Desktop Center Tabs */}
        <div className="hidden lg:flex items-center gap-1.5 bg-[#F4F6F2] border border-[#E4E9E4] p-1 rounded-2xl">
          <button
            type="button"
            onClick={() => setActiveTab("tasks")}
            className={`px-4 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition ${
              activeTab === "tasks"
                ? "bg-[#286653] text-[#FFFFFF]"
                : "text-[#7B8980] hover:text-[#202B26]"
            }`}
          >
            <Truck className="w-3.5 h-3.5" />
            Tasks ({activeDeliveries.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("cash")}
            className={`px-4 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition ${
              activeTab === "cash"
                ? "bg-[#286653] text-[#FFFFFF]"
                : "text-[#7B8980] hover:text-[#202B26]"
            }`}
          >
            <Wallet className="w-3.5 h-3.5" />
            Cash (₹{unsettledCodAmount})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("history")}
            className={`px-4 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition ${
              activeTab === "history"
                ? "bg-[#286653] text-[#FFFFFF]"
                : "text-[#7B8980] hover:text-[#202B26]"
            }`}
          >
            <History className="w-3.5 h-3.5" />
            History ({completedDeliveries.length})
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {activeRider && (
            <button
              type="button"
              onClick={() => toggleRiderOnline(activeRider.id)}
              className={`min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition active:scale-95 cursor-pointer ${
                activeRider.isOnline
                  ? "bg-[#E5EEE7] text-[#202B26]"
                  : "bg-[#F4F6F2] text-[#7B8980] border border-[#E4E9E4]"
              }`}
            >
              <Power className="w-3.5 h-3.5" />
              {activeRider.isOnline ? "Online" : "Offline"}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              logout();
              router.replace("/login");
            }}
            title="Sign Out"
            className="h-9 px-3 rounded-full bg-[#F4F6F2] border border-[#E4E9E4] flex items-center justify-center gap-1.5 text-xs font-semibold text-[#202B26] active:scale-95 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      {/* Main Scrollable App Body */}
      <main className="flex-1 px-4 sm:px-6 py-4 sm:py-6 pb-24 lg:pb-8 space-y-4">
        {/* Shift Summary Strip */}
        <div className="grid grid-cols-3 gap-2">
          <div className="bg-[#FFFFFF] rounded-2xl border border-[#E4E9E4] p-3 text-center">
            <span className="text-[10px] font-medium text-[#7B8980] uppercase tracking-wider block">
              Pending
            </span>
            <span className="text-xl font-bold text-[#202B26] tabular-nums">
              {activeDeliveries.length}
            </span>
          </div>
          <div className="bg-[#FFFFFF] rounded-2xl border border-[#E4E9E4] p-3 text-center">
            <span className="text-[10px] font-medium text-[#7B8980] uppercase tracking-wider block">
              Delivered
            </span>
            <span className="text-xl font-bold text-[#202B26] tabular-nums">
              {completedDeliveries.length}
            </span>
          </div>
          <div className="bg-[#FFFFFF] rounded-2xl border border-[#E4E9E4] p-3 text-center">
            <span className="text-[10px] font-medium text-[#7B8980] uppercase tracking-wider block">
              Cash Hand
            </span>
            <span className="text-xl font-bold text-[#202B26] tabular-nums">
              ₹{unsettledCodAmount}
            </span>
          </div>
        </div>

        {/* TAB 1: ACTIVE TASKS */}
        {activeTab === "tasks" && (
          <>
            {!activeRider?.isOnline && (
              <div className="rounded-2xl bg-[#E5EEE7] border border-[#E4E9E4] px-4 py-3 text-xs font-semibold text-[#202B26] flex items-center justify-between gap-2">
                <span>You are currently Offline. Go Online to receive orders.</span>
                <button
                  type="button"
                  onClick={() =>
                    activeRider && toggleRiderOnline(activeRider.id)
                  }
                  className="px-3 py-1 rounded-full bg-[#286653] text-[#FFFFFF] text-[11px] font-bold shrink-0 cursor-pointer"
                >
                  Go Online
                </button>
              </div>
            )}

            {activeDeliveries.length === 0 ? (
              <div className="bg-[#FFFFFF] rounded-3xl border border-[#E4E9E4] p-10 text-center space-y-2">
                <Truck className="w-8 h-8 text-[#7B8980] mx-auto" />
                <p className="text-sm font-bold text-[#202B26]">
                  No Active Deliveries
                </p>
                <p className="text-xs text-[#7B8980]">
                  New orders assigned by your store will appear here.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeDeliveries.map((order) => {
                const store = stores.find((s) => s.id === order.storeId);
                const action = getNextStatus(order.status);
                const stepIdx = getStepIndex(order.status);
                const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  `${order.street}, ${order.pincode}, Jaipur, India`
                )}`;

                return (
                  <div
                    key={order.id}
                    className="bg-[#FFFFFF] rounded-3xl border border-[#E4E9E4] p-4 space-y-4 shadow-xs"
                  >
                    {/* Order Header + Payment Pill */}
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-bold text-[#7B8980] uppercase tracking-wider">
                          {order.orderNumber} · {order.distanceKm} km
                        </span>
                        <h2 className="text-base font-bold text-[#202B26]">
                          {order.customerName}
                        </h2>
                      </div>

                      {order.paymentMethod === "cod" ? (
                        order.codCollected ? (
                          <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#E5EEE7] text-[#202B26] text-xs font-bold shrink-0">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Collected ₹{order.totalAmount}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-amber-100 border border-amber-300 text-amber-950 text-xs font-bold shrink-0">
                            <Wallet className="w-3.5 h-3.5" />
                            Collect ₹{order.totalAmount}
                          </span>
                        )
                      ) : (
                        <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#E5EEE7] text-[#202B26] text-xs font-bold shrink-0">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Paid ₹{order.totalAmount}
                        </span>
                      )}
                    </div>

                    {/* 4-Step Progress Bar */}
                    <div className="grid grid-cols-4 gap-1.5">
                      {DELIVERY_STEPS.map((step, i) => {
                        const done = i <= stepIdx;
                        return (
                          <div key={step.key} className="text-center">
                            <div
                              className={`h-1.5 rounded-full mb-1 ${
                                done ? "bg-[#286653]" : "bg-[#E4E9E4]"
                              }`}
                            />
                            <span
                              className={`text-[10px] ${
                                done
                                  ? "font-bold text-[#202B26]"
                                  : "text-[#7B8980]"
                              }`}
                            >
                              {step.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Route Timeline: Pickup -> Drop */}
                    <div className="rounded-2xl bg-[#F4F6F2]/70 border border-[#E4E9E4] p-3.5 space-y-3 text-xs">
                      <div className="flex items-start gap-2.5">
                        <span className="mt-1 h-2.5 w-2.5 rounded-full bg-[#286653] shrink-0" />
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#7B8980] block">
                            Pickup · {store?.code}
                          </span>
                          <span className="font-bold text-[#202B26] block">
                            {store?.name}
                          </span>
                          <span className="text-[#7B8980] break-words">
                            {store?.street}
                          </span>
                        </div>
                      </div>

                      <div className="border-t border-dashed border-[#E4E9E4]" />

                      <div className="flex items-start gap-2.5">
                        <MapPin className="w-4 h-4 text-[#202B26] shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#7B8980] block">
                            Drop · {order.locationType}
                          </span>
                          <span className="font-semibold text-[#202B26] break-words">
                            {order.street}, PIN {order.pincode}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Items in Bag */}
                    <div className="rounded-2xl bg-[#F4F6F2]/45 border border-[#E4E9E4] px-3.5 py-2.5 text-xs flex items-start gap-2">
                      <Package className="w-4 h-4 text-[#202B26] shrink-0 mt-0.5" />
                      <span className="text-[#7B8980] break-words">
                        <strong className="text-[#202B26]">
                          {order.items.length} items:
                        </strong>{" "}
                        {order.items.map((it) => it.name).join(", ")}
                      </span>
                    </div>

                    {/* Quick Call + Navigate */}
                    <div className="grid grid-cols-2 gap-2.5">
                      <a
                        href={`tel:${order.customerPhone.replace(/\s+/g, "")}`}
                        className="min-h-[48px] rounded-2xl bg-[#F4F6F2] border border-[#E4E9E4] active:scale-[0.98] text-[#202B26] font-bold text-xs flex items-center justify-center gap-2 transition select-none"
                      >
                        <Phone className="w-4 h-4" />
                        Call Customer
                      </a>
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="min-h-[48px] rounded-2xl bg-[#F4F6F2] border border-[#E4E9E4] active:scale-[0.98] text-[#202B26] font-bold text-xs flex items-center justify-center gap-2 transition select-none"
                      >
                        <Navigation className="w-4 h-4" />
                        Navigate
                      </a>
                    </div>

                    {/* Separate COD Collection Verification */}
                    {order.paymentMethod === "cod" && !order.codCollected && (
                      <button
                        type="button"
                        onClick={() => confirmCodCollection(order.id)}
                        className="w-full min-h-[48px] rounded-2xl bg-[#E5EEE7] active:scale-[0.98] text-[#202B26] font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer select-none"
                      >
                        <Wallet className="w-4 h-4" />
                        Confirm Cash Collected (₹{order.totalAmount})
                      </button>
                    )}

                    {/* Primary App Action */}
                    {action && (
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(order.id, action.next)}
                        className="w-full min-h-[54px] rounded-2xl bg-[#286653] active:scale-[0.98] text-[#FFFFFF] font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer select-none"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        {action.label}
                      </button>
                    )}
                  </div>
                );
              })}
              </div>
            )}
          </>
        )}

        {/* TAB 2: CASH / COD SETTLEMENT */}
        {activeTab === "cash" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-5 bg-[#FFFFFF] rounded-3xl border border-[#E4E9E4] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-medium text-[#7B8980] block">
                    Cash in Hand (Unsettled)
                  </span>
                  <span className="text-3xl font-bold text-[#202B26] tabular-nums">
                    ₹{unsettledCodAmount}
                  </span>
                </div>
                <span className="h-12 w-12 rounded-2xl bg-[#E5EEE7] flex items-center justify-center">
                  <Wallet className="w-6 h-6 text-[#202B26]" />
                </span>
              </div>

              <div className="text-xs text-[#7B8980] flex justify-between pt-2 border-t border-[#E4E9E4]">
                <span>Total COD Collected Today</span>
                <strong className="text-[#202B26]">₹{codCollectedTotal}</strong>
              </div>

              {unsettledCodAmount > 0 && activeRider ? (
                <button
                  type="button"
                  onClick={() =>
                    submitCodSettlement(activeRider.id, unsettledStoreId)
                  }
                  className="w-full min-h-[52px] rounded-2xl bg-[#286653] active:scale-[0.98] text-[#FFFFFF] font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  Submit ₹{unsettledCodAmount} to Store
                </button>
              ) : (
                <div className="rounded-2xl bg-[#F4F6F2] border border-[#E4E9E4] p-3 text-xs text-center text-[#7B8980]">
                  All collected COD cash has been submitted to the store.
                </div>
              )}
            </div>

            <div className="lg:col-span-7 bg-[#FFFFFF] rounded-3xl border border-[#E4E9E4] p-4 sm:p-5 space-y-2.5">
              <h3 className="text-xs font-bold text-[#202B26] uppercase tracking-wider">
                Handover History ({riderSettlements.length})
              </h3>
              {riderSettlements.length === 0 ? (
                <p className="text-xs text-[#7B8980] py-4 text-center">
                  No COD cash handovers submitted yet.
                </p>
              ) : (
                riderSettlements.map((st) => (
                  <div
                    key={st.id}
                    className="rounded-2xl bg-[#F4F6F2]/70 border border-[#E4E9E4] p-3 flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-bold text-[#202B26] block">
                        ₹{st.amount} · {st.orderNumbers.join(", ")}
                      </span>
                      <span className="text-[11px] text-[#7B8980]">
                        Submitted {st.submittedAt}
                      </span>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        st.status === "settled"
                          ? "bg-[#E5EEE7] text-[#202B26]"
                          : "bg-amber-100 text-amber-900"
                      }`}
                    >
                      {st.status === "settled" ? "Settled" : "Pending"}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 3: COMPLETED HISTORY */}
        {activeTab === "history" && (
          <div>
            {completedDeliveries.length === 0 ? (
              <div className="bg-[#FFFFFF] rounded-3xl border border-[#E4E9E4] p-10 text-center space-y-2">
                <History className="w-8 h-8 text-[#7B8980] mx-auto" />
                <p className="text-sm font-bold text-[#202B26]">
                  No Completed Deliveries Yet
                </p>
                <p className="text-xs text-[#7B8980]">
                  Completed orders and timestamps will show here.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {completedDeliveries.map((order) => (
                  <div
                    key={order.id}
                    className="bg-[#FFFFFF] rounded-2xl border border-[#E4E9E4] p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#202B26]">
                        {order.orderNumber} · {order.customerName}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#E5EEE7] text-[#202B26] text-[11px] font-bold">
                        Delivered
                      </span>
                    </div>
                    <p className="text-xs text-[#7B8980]">
                      {order.street}, PIN {order.pincode}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E4E9E4] text-[11px] text-[#7B8980]">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {order.deliveredAt ?? "Delivered"}
                      </span>
                      <span className="font-bold text-[#202B26]">
                        ₹{order.totalAmount} (
                        {order.paymentMethod === "cod" ? "COD" : "Razorpay"})
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Native Mobile Bottom Navigation Bar (hidden on PC) */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 max-w-md md:max-w-3xl mx-auto bg-[#FFFFFF]/95 backdrop-blur border-t border-x border-[#E4E9E4] rounded-t-2xl shadow-[0_-6px_20px_rgba(32,43,38,0.08)] grid grid-cols-3 px-2 py-1.5">
        <button
          type="button"
          onClick={() => setActiveTab("tasks")}
          className={`min-h-[52px] flex flex-col items-center justify-center gap-1 rounded-2xl text-[11px] font-bold transition cursor-pointer ${
            activeTab === "tasks"
              ? "bg-[#286653] text-[#FFFFFF]"
              : "text-[#7B8980]"
          }`}
        >
          <Truck className="w-4 h-4" />
          <span>Tasks ({activeDeliveries.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("cash")}
          className={`min-h-[52px] flex flex-col items-center justify-center gap-1 rounded-2xl text-[11px] font-bold transition cursor-pointer ${
            activeTab === "cash"
              ? "bg-[#286653] text-[#FFFFFF]"
              : "text-[#7B8980]"
          }`}
        >
          <Wallet className="w-4 h-4" />
          <span>Cash (₹{unsettledCodAmount})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("history")}
          className={`min-h-[52px] flex flex-col items-center justify-center gap-1 rounded-2xl text-[11px] font-bold transition cursor-pointer ${
            activeTab === "history"
              ? "bg-[#286653] text-[#FFFFFF]"
              : "text-[#7B8980]"
          }`}
        >
          <History className="w-4 h-4" />
          <span>History ({completedDeliveries.length})</span>
        </button>
      </nav>
    </div>
  );
}
