"use client";

import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  ClipboardList,
  IndianRupee,
  Lock,
  MapPin,
  Package,
  Phone,
  ShoppingBag,
  Store,
} from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { usePortal } from "@/lib/portal-store";
import { useStoreScope } from "@/lib/use-store-scope";

export default function StoreDashboardPage() {
  const { medicines, toggleStoreOpen } = usePortal();
  const {
    activeStore,
    storeOrders,
    activeOrdersCount,
    pendingRxCount,
    lowStockCount,
  } = useStoreScope();

  return (
    <PortalShell
      title="Shop Dashboard"
      subtitle="Overview of your assigned PharmacyWala store"
      allowedRoles={["store_manager", "owner"]}
    >
      {/* Shop Profile Card */}
      <div className="bg-[#FFFDF5] rounded-3xl border border-[#EAE1C5] p-5 sm:p-6 mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="h-12 w-12 rounded-2xl bg-[#FAF5DC] border border-[#EAE1C5] flex items-center justify-center shrink-0">
            <Store className="w-6 h-6 text-[#B88A32]" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#B88A32]">
                {activeStore?.code}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] text-[#716957]">
                <Lock className="w-3 h-3" /> Assigned Store Only
              </span>
            </div>
            <h2 className="text-lg font-bold text-[#302B20]">
              {activeStore?.name}
            </h2>
            <p className="text-xs text-[#716957] flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#B88A32]" />
              {activeStore?.street} · PIN {activeStore?.pincode}
            </p>
            <p className="text-xs text-[#716957] flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#B88A32]" />
              {activeStore?.phone} · Manager: {activeStore?.managerName}
            </p>
          </div>
        </div>

        {activeStore && (
          <button
            type="button"
            onClick={() => toggleStoreOpen(activeStore.id)}
            className={`px-4 py-2 rounded-full text-xs font-bold cursor-pointer transition ${
              activeStore.isOpen
                ? "bg-[#FAF5DC] text-[#302B20] border border-[#EAE1C5]"
                : "bg-red-50 text-red-700 border border-red-200"
            }`}
          >
            {activeStore.isOpen ? "Shop Open (Click to Close)" : "Shop Closed"}
          </button>
        )}
      </div>

      {/* Store KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <div className="bg-[#FFFDF5] rounded-2xl border border-[#EAE1C5] p-4">
          <span className="text-xs text-[#716957] flex items-center gap-1.5">
            <ShoppingBag className="w-4 h-4 text-[#B88A32]" /> Today&apos;s Orders
          </span>
          <p className="text-2xl font-bold text-[#302B20] mt-1.5">
            {storeOrders.length}
          </p>
          <p className="text-[11px] text-[#716957] mt-1">
            {activeOrdersCount} currently active
          </p>
        </div>

        <div className="bg-[#FFFDF5] rounded-2xl border border-[#EAE1C5] p-4">
          <span className="text-xs text-[#716957] flex items-center gap-1.5">
            <ClipboardList className="w-4 h-4 text-[#B88A32]" /> Pending Rx
          </span>
          <p className="text-2xl font-bold text-[#302B20] mt-1.5">
            {pendingRxCount}
          </p>
          <p className="text-[11px] text-[#B88A32] font-semibold mt-1">
            Needs pharmacist review
          </p>
        </div>

        <div className="bg-[#FFFDF5] rounded-2xl border border-[#EAE1C5] p-4">
          <span className="text-xs text-[#716957] flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-[#B88A32]" /> Low-Stock Alerts
          </span>
          <p className="text-2xl font-bold text-[#302B20] mt-1.5">
            {lowStockCount}
          </p>
          <p className="text-[11px] text-[#716957] mt-1">
            Out of {medicines.length} medicines
          </p>
        </div>

        <div className="bg-[#FFFDF5] rounded-2xl border border-[#EAE1C5] p-4">
          <span className="text-xs text-[#716957] flex items-center gap-1.5">
            <IndianRupee className="w-4 h-4 text-[#B88A32]" /> Store Revenue
          </span>
          <p className="text-2xl font-bold text-[#302B20] mt-1.5">
            ₹{(activeStore?.todayRevenue ?? 0).toLocaleString("en-IN")}
          </p>
          <p className="text-[11px] text-[#B88A32] font-semibold mt-1">
            Today&apos;s collection
          </p>
        </div>
      </div>

      {/* Separate Navigation Cards: Orders & Manage Inventory */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Link
          href="/store/orders"
          className="group bg-[#FFFDF5] rounded-3xl border border-[#EAE1C5] p-6 hover:border-[#B88A32] transition flex flex-col justify-between"
        >
          <div>
            <div className="h-11 w-11 rounded-2xl bg-[#FAF5DC] border border-[#EAE1C5] flex items-center justify-center mb-4">
              <ClipboardList className="w-5 h-5 text-[#B88A32]" />
            </div>
            <h3 className="text-base font-bold text-[#302B20]">
              Orders &amp; Prescriptions
            </h3>
            <p className="text-xs text-[#716957] mt-1">
              Review uploaded prescriptions, approve or reject with a reason,
              pack orders, and assign delivery partners.
            </p>
          </div>
          <div className="mt-5 pt-4 border-t border-[#EAE1C5] flex items-center justify-between text-xs font-bold text-[#B88A32]">
            <span>Open Orders ({storeOrders.length})</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
          </div>
        </Link>

        <Link
          href="/store/inventory"
          className="group bg-[#FFFDF5] rounded-3xl border border-[#EAE1C5] p-6 hover:border-[#B88A32] transition flex flex-col justify-between"
        >
          <div>
            <div className="h-11 w-11 rounded-2xl bg-[#FAF5DC] border border-[#EAE1C5] flex items-center justify-center mb-4">
              <Package className="w-5 h-5 text-[#B88A32]" />
            </div>
            <h3 className="text-base font-bold text-[#302B20]">
              Manage Store Inventory
            </h3>
            <p className="text-xs text-[#716957] mt-1">
              Update stock levels (-1, +1, +10), check expiry dates, filter low
              stock, and add new medicines with photo &amp; salt details.
            </p>
          </div>
          <div className="mt-5 pt-4 border-t border-[#EAE1C5] flex items-center justify-between text-xs font-bold text-[#B88A32]">
            <span>Manage Inventory ({medicines.length} items)</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
          </div>
        </Link>
      </div>
    </PortalShell>
  );
}
