"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  MapPin,
  Navigation,
  Phone,
  Truck,
  Wallet,
} from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { usePortal } from "@/lib/portal-store";
import { OrderStatus } from "@/lib/types";

function getNextStatus(
  status: OrderStatus
): { next: OrderStatus; label: string } | null {
  if (status === "packed" || status === "accepted") {
    return { next: "picked_up", label: "Mark Picked Up" };
  }
  if (status === "picked_up") {
    return { next: "out_for_delivery", label: "Start Delivery" };
  }
  if (status === "out_for_delivery") {
    return { next: "delivered", label: "Mark Delivered" };
  }
  return null;
}

export default function DeliveryPortalPage() {
  const { session, staff, stores, orders, updateOrderStatus } = usePortal();

  const riders = useMemo(
    () => staff.filter((s) => s.role === "delivery" && s.active),
    [staff]
  );

  const [selectedRiderId, setSelectedRiderId] = useState(
    session?.role === "delivery"
      ? session.staffId
      : riders[0]?.id ?? "rider-1"
  );
  const [tab, setTab] = useState<"active" | "completed">("active");

  const riderOrders = useMemo(() => {
    return orders.filter((o) => {
      const assignedToMe = o.assignedRiderId === selectedRiderId;
      if (!assignedToMe) return false;
      return tab === "active"
        ? o.status !== "delivered"
        : o.status === "delivered";
    });
  }, [orders, selectedRiderId, tab]);

  return (
    <PortalShell
      title="Delivery Partner App"
      subtitle="Mobile-first route, customer calls & live status updates"
    >
      <div className="max-w-lg mx-auto space-y-4">
        {/* Rider Selector */}
        <div className="bg-white rounded-2xl border border-gray-200 p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-[#0B7A75] text-white flex items-center justify-center">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Signed-in Rider</p>
              <select
                value={selectedRiderId}
                onChange={(e) => setSelectedRiderId(e.target.value)}
                className="font-bold text-sm text-[#181920] bg-transparent focus:outline-none cursor-pointer"
              >
                {riders.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.phone})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Active / Completed Tabs */}
        <div className="grid grid-cols-2 gap-2 bg-[#F5F4F0] p-1 rounded-2xl">
          <button
            type="button"
            onClick={() => setTab("active")}
            className={`py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              tab === "active"
                ? "bg-[#181920] text-white"
                : "text-slate-600"
            }`}
          >
            Active Deliveries
          </button>
          <button
            type="button"
            onClick={() => setTab("completed")}
            className={`py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              tab === "completed"
                ? "bg-[#0B7A75] text-white"
                : "text-slate-600"
            }`}
          >
            Completed
          </button>
        </div>

        {/* Delivery Cards */}
        {riderOrders.length === 0 ? (
          <div className="bg-white rounded-3xl border border-gray-200 p-8 text-center text-sm text-slate-500">
            {tab === "active"
              ? "No active deliveries assigned right now."
              : "No completed deliveries yet."}
          </div>
        ) : (
          riderOrders.map((order) => {
            const store = stores.find((s) => s.id === order.storeId);
            const action = getNextStatus(order.status);
            const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              `${order.street}, ${order.pincode}, India`
            )}`;

            return (
              <div
                key={order.id}
                className="bg-white rounded-3xl border border-gray-200 p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold text-[#0284C7]">
                      {order.orderNumber} · Pickup: {store?.name}
                    </span>
                    <h3 className="text-base font-bold text-[#181920] mt-0.5">
                      {order.customerName}
                    </h3>
                  </div>

                  {order.paymentMethod === "cod" &&
                  order.status !== "delivered" ? (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-100 border border-amber-300 text-xs font-bold text-amber-900">
                      <Wallet className="w-3.5 h-3.5" />
                      Collect ₹{order.totalAmount} COD
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#DAD1FF] border border-[#BFB2FC] text-xs font-bold text-[#181920]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Paid ₹{order.totalAmount}
                    </span>
                  )}
                </div>

                <div className="rounded-2xl bg-[#F5F6F8] p-3.5 text-xs text-slate-700 flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#0284C7] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-[#181920] block">
                      {order.locationType}
                    </span>
                    <span>
                      {order.street}, Pincode {order.pincode}
                    </span>
                  </div>
                </div>

                {/* Large Tap Targets for Mobile Rider */}
                <div className="grid grid-cols-2 gap-3">
                  <a
                    href={`tel:${order.customerPhone.replace(/\s+/g, "")}`}
                    className="min-h-[48px] rounded-2xl bg-[#F5F4F0] hover:bg-gray-200 text-[#181920] font-semibold text-xs flex items-center justify-center gap-2 transition"
                  >
                    <Phone className="w-4 h-4 text-[#0B7A75]" />
                    Call Customer
                  </a>
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="min-h-[48px] rounded-2xl bg-[#F5F4F0] hover:bg-gray-200 text-[#181920] font-semibold text-xs flex items-center justify-center gap-2 transition"
                  >
                    <Navigation className="w-4 h-4 text-[#0284C7]" />
                    Directions
                  </a>
                </div>

                {action && (
                  <button
                    type="button"
                    onClick={() => updateOrderStatus(order.id, action.next)}
                    className="w-full min-h-[52px] rounded-2xl bg-[#181920] hover:bg-black text-white font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {action.label}
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </PortalShell>
  );
}
