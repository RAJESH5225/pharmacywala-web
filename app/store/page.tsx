"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Minus,
  PackageCheck,
  Plus,
  Search,
  Store,
  UserCheck,
} from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { getSellingPrice, usePortal } from "@/lib/portal-store";
import { OrderStatus } from "@/lib/types";

const STATUS_BADGE: Record<OrderStatus, { label: string; cls: string }> = {
  pending_rx: {
    label: "Pending Rx Review",
    cls: "bg-amber-100 text-amber-900 border-amber-300",
  },
  accepted: {
    label: "Accepted",
    cls: "bg-sky-100 text-sky-900 border-sky-200",
  },
  packed: {
    label: "Packed & Ready",
    cls: "bg-[#DAD1FF] text-[#181920] border-[#BFB2FC]",
  },
  picked_up: {
    label: "Picked Up",
    cls: "bg-indigo-100 text-indigo-900 border-indigo-200",
  },
  out_for_delivery: {
    label: "Out for Delivery",
    cls: "bg-teal-100 text-[#0B7A75] border-teal-200",
  },
  delivered: {
    label: "Delivered",
    cls: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
};

export default function StorePortalPage() {
  const {
    session,
    stores,
    staff,
    medicines,
    orders,
    updateMedicineStock,
    approvePrescription,
    updateOrderStatus,
    assignRider,
  } = usePortal();

  const [selectedStoreId, setSelectedStoreId] = useState(
    session?.storeId ?? stores[0]?.id ?? "store-1"
  );
  const [search, setSearch] = useState("");
  const [lowStockOnly, setLowStockOnly] = useState(false);

  const activeStore =
    stores.find((s) => s.id === selectedStoreId) ?? stores[0];

  const riders = useMemo(
    () => staff.filter((s) => s.role === "delivery" && s.active),
    [staff]
  );

  const storeOrders = useMemo(
    () => orders.filter((o) => o.storeId === activeStore?.id),
    [orders, activeStore]
  );

  const storeMedicines = useMemo(() => {
    const q = search.trim().toLowerCase();
    return medicines.filter((m) => {
      const matches =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.salt.toLowerCase().includes(q);
      if (!matches) return false;
      if (!lowStockOnly) return true;
      const qty = m.stockByStore[activeStore?.id ?? ""] ?? 0;
      return qty <= m.lowStockThreshold;
    });
  }, [medicines, activeStore, search, lowStockOnly]);

  const lowStockCount = useMemo(
    () =>
      medicines.filter(
        (m) =>
          (m.stockByStore[activeStore?.id ?? ""] ?? 0) <= m.lowStockThreshold
      ).length,
    [medicines, activeStore]
  );

  return (
    <PortalShell
      title="Store Manager Dashboard"
      subtitle="Prescription Review, Order Packing & Local Store Inventory"
    >
      {/* Store Switcher Bar */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-[#F5F4F0] flex items-center justify-center">
            <Store className="w-5 h-5 text-[#0284C7]" />
          </div>
          <div>
            <p className="text-xs text-slate-500">Active Store Scope (RLS)</p>
            <select
              value={activeStore?.id}
              onChange={(e) => setSelectedStoreId(e.target.value)}
              className="font-bold text-sm text-[#181920] bg-transparent focus:outline-none cursor-pointer"
            >
              {stores.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.code}) — {s.pincode}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <div className="px-3 py-1.5 rounded-xl bg-[#F5F6F8]">
            <span className="text-slate-500">Orders: </span>
            <strong className="text-[#181920]">{storeOrders.length}</strong>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-900">
            <span>Low Stock: </span>
            <strong>{lowStockCount}</strong>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Orders & Prescription Queue */}
        <section className="lg:col-span-7 space-y-4">
          <h2 className="text-sm font-bold text-[#181920] flex items-center gap-2">
            <ClipboardCheck className="w-4 h-4 text-[#0284C7]" />
            Orders &amp; Prescription Queue ({storeOrders.length})
          </h2>

          {storeOrders.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center text-sm text-slate-500">
              No active orders for {activeStore?.name}.
            </div>
          ) : (
            storeOrders.map((order) => {
              const badge = STATUS_BADGE[order.status];
              return (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl border border-gray-200 p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-sm text-[#181920]">
                        {order.orderNumber}
                      </span>
                      <span className="text-xs text-slate-400 ml-2">
                        {order.createdAt}
                      </span>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${badge.cls}`}
                    >
                      {badge.label}
                    </span>
                  </div>

                  <div className="text-xs text-slate-600 flex flex-wrap gap-x-4 gap-y-1">
                    <span>
                      <strong className="text-[#181920]">
                        {order.customerName}
                      </strong>{" "}
                      ({order.customerPhone})
                    </span>
                    <span>
                      {order.street}, {order.pincode} · {order.locationType}
                    </span>
                  </div>

                  <div className="bg-[#F5F6F8] rounded-xl p-3 text-xs space-y-1">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between">
                        <span className="text-[#181920]">{item.name}</span>
                        <span className="font-semibold">₹{item.price}</span>
                      </div>
                    ))}
                    <div className="pt-1.5 mt-1.5 border-t border-gray-200 flex justify-between font-bold text-[#181920]">
                      <span>
                        Total (
                        {order.paymentMethod === "razorpay"
                          ? "Paid · Razorpay"
                          : "Cash on Delivery"}
                        )
                      </span>
                      <span>₹{order.totalAmount}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-2">
                      {order.hasPrescription && (
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                            order.prescriptionVerified
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-800"
                          }`}
                        >
                          <FileText className="w-3.5 h-3.5" />
                          {order.prescriptionVerified
                            ? "Rx Approved"
                            : "Rx Attached"}
                        </span>
                      )}

                      {order.status === "pending_rx" && (
                        <button
                          type="button"
                          onClick={() => approvePrescription(order.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#009DE0] hover:bg-[#0284C7] text-white text-xs font-semibold cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Approve Rx
                        </button>
                      )}

                      {order.status === "accepted" && (
                        <button
                          type="button"
                          onClick={() => updateOrderStatus(order.id, "packed")}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#DAD1FF] border border-[#BFB2FC] text-[#181920] text-xs font-semibold cursor-pointer"
                        >
                          <PackageCheck className="w-3.5 h-3.5" />
                          Mark Packed
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                      <select
                        value={order.assignedRiderId ?? ""}
                        onChange={(e) => assignRider(order.id, e.target.value)}
                        className="text-xs px-2.5 py-1.5 rounded-xl border border-gray-200 bg-[#F5F6F8] text-[#181920] cursor-pointer"
                      >
                        <option value="">Assign Rider...</option>
                        {riders.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </section>

        {/* Right: Local Store Inventory */}
        <section className="lg:col-span-5">
          <div className="bg-white rounded-3xl border border-gray-200 p-4">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="text-sm font-bold text-[#181920]">
                Local Store Stock
              </h2>
              <button
                type="button"
                onClick={() => setLowStockOnly((v) => !v)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                  lowStockOnly
                    ? "bg-amber-100 border-amber-300 text-amber-900"
                    : "bg-[#F5F6F8] border-gray-200 text-slate-600"
                }`}
              >
                Low Stock ({lowStockCount})
              </button>
            </div>

            <div className="relative mb-3">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter store medicines..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 bg-[#F5F6F8] text-xs focus:outline-none focus:ring-2 focus:ring-[#009DE0] focus:bg-white"
              />
            </div>

            <div className="divide-y divide-gray-100">
              {storeMedicines.map((med) => {
                const qty = med.stockByStore[activeStore?.id ?? ""] ?? 0;
                const isLow = qty <= med.lowStockThreshold;
                const price = getSellingPrice(med.mrp, med.discountPercent);
                return (
                  <div
                    key={med.id}
                    className="py-3 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-semibold text-[#181920] truncate">
                          {med.name}
                        </span>
                        {isLow && (
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500">
                        ₹{price} · {med.unit}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          updateMedicineStock(
                            med.id,
                            activeStore.id,
                            qty - 1
                          )
                        }
                        className="p-1.5 rounded-lg bg-[#F5F4F0] hover:bg-gray-200 cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span
                        className={`w-9 text-center text-xs font-bold tabular-nums ${
                          isLow ? "text-amber-700" : "text-[#181920]"
                        }`}
                      >
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateMedicineStock(
                            med.id,
                            activeStore.id,
                            qty + 1
                          )
                        }
                        className="p-1.5 rounded-lg bg-[#F5F4F0] hover:bg-gray-200 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateMedicineStock(
                            med.id,
                            activeStore.id,
                            qty + 10
                          )
                        }
                        className="ml-1 px-2 py-1 rounded-lg bg-[#DAD1FF] text-[10px] font-bold text-[#181920] cursor-pointer"
                      >
                        +10
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </PortalShell>
  );
}
