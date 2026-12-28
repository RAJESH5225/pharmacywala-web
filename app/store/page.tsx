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
      subtitle="Overview of your assigned PHARMACYWALA'S store"
      allowedRoles={["store_manager", "owner"]}
    >
      {/* Shop Profile Card */}
      <div className="bg-[#FFFFFF] rounded-3xl border border-[#E4E9E4] p-5 sm:p-6 mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="h-12 w-12 rounded-2xl bg-[#F4F6F2] border border-[#E4E9E4] flex items-center justify-center shrink-0">
            <Store className="w-6 h-6 text-[#202B26]" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#202B26]">
                {activeStore?.code}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] text-[#7B8980]">
                <Lock className="w-3 h-3" /> Assigned Store Only
              </span>
            </div>
            <h2 className="text-lg font-bold text-[#202B26]">
              {activeStore?.name}
            </h2>
            <p className="text-xs text-[#7B8980] flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#202B26]" />
              {activeStore?.street} · PIN {activeStore?.pincode}
            </p>
            <p className="text-xs text-[#7B8980] flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#202B26]" />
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
                ? "bg-[#F4F6F2] text-[#202B26] border border-[#E4E9E4]"
                : "bg-red-50 text-red-700 border border-red-200"
            }`}
          >
            {activeStore.isOpen ? "Shop Open (Click to Close)" : "Shop Closed"}
          </button>
        )}
      </div>

      {/* Store KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <div className="bg-[#FFFFFF] rounded-2xl border border-[#E4E9E4] p-4">
          <span className="text-xs text-[#7B8980] flex items-center gap-1.5">
            <ShoppingBag className="w-4 h-4 text-[#202B26]" /> Today&apos;s Orders
          </span>
          <p className="text-2xl font-bold text-[#202B26] mt-1.5">
            {storeOrders.length}
          </p>
          <p className="text-[11px] text-[#7B8980] mt-1">
            {activeOrdersCount} currently active
          </p>
        </div>

        <div className="bg-[#FFFFFF] rounded-2xl border border-[#E4E9E4] p-4">
          <span className="text-xs text-[#7B8980] flex items-center gap-1.5">
            <ClipboardList className="w-4 h-4 text-[#202B26]" /> Pending Rx
          </span>
          <p className="text-2xl font-bold text-[#202B26] mt-1.5">
            {pendingRxCount}
          </p>
          <p className="text-[11px] text-[#202B26] font-semibold mt-1">
            Needs pharmacist review
          </p>
        </div>

        <div className="bg-[#FFFFFF] rounded-2xl border border-[#E4E9E4] p-4">
          <span className="text-xs text-[#7B8980] flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-[#202B26]" /> Low-Stock Alerts
          </span>
          <p className="text-2xl font-bold text-[#202B26] mt-1.5">
            {lowStockCount}
          </p>
          <p className="text-[11px] text-[#7B8980] mt-1">
            Out of {medicines.length} medicines
          </p>
        </div>

        <div className="bg-[#FFFFFF] rounded-2xl border border-[#E4E9E4] p-4">
          <span className="text-xs text-[#7B8980] flex items-center gap-1.5">
            <IndianRupee className="w-4 h-4 text-[#202B26]" /> Store Revenue
          </span>
          <p className="text-2xl font-bold text-[#202B26] mt-1.5">
            ₹{(activeStore?.todayRevenue ?? 0).toLocaleString("en-IN")}
          </p>
          <p className="text-[11px] text-[#202B26] font-semibold mt-1">
            Today&apos;s collection
          </p>
        </div>
      </div>

      {/* Separate Navigation Cards: Orders & Manage Inventory */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Link
          href="/store/orders"
          className="group bg-[#FFFFFF] rounded-3xl border border-[#E4E9E4] p-6 hover:border-[#286653] transition flex flex-col justify-between"
        >
          <div>
            <div className="h-11 w-11 rounded-2xl bg-[#F4F6F2] border border-[#E4E9E4] flex items-center justify-center mb-4">
              <ClipboardList className="w-5 h-5 text-[#202B26]" />
            </div>
            <h3 className="text-base font-bold text-[#202B26]">
              Orders &amp; Prescriptions
            </h3>
            <p className="text-xs text-[#7B8980] mt-1">
              Review uploaded prescriptions, approve or reject with a reason,
              pack orders, and assign delivery partners.
            </p>
          </div>
          <div className="mt-5 pt-4 border-t border-[#E4E9E4] flex items-center justify-between text-xs font-bold text-[#202B26]">
            <span>Open Orders ({storeOrders.length})</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
          </div>
        </Link>

        <Link
          href="/store/inventory"
          className="group bg-[#FFFFFF] rounded-3xl border border-[#E4E9E4] p-6 hover:border-[#286653] transition flex flex-col justify-between"
        >
          <div>
            <div className="h-11 w-11 rounded-2xl bg-[#F4F6F2] border border-[#E4E9E4] flex items-center justify-center mb-4">
              <Package className="w-5 h-5 text-[#202B26]" />
            </div>
            <h3 className="text-base font-bold text-[#202B26]">
              Manage Store Inventory
            </h3>
            <p className="text-xs text-[#7B8980] mt-1">
              Update stock levels (-1, +1, +10), check expiry dates, filter low
              stock, and add new medicines with photo &amp; salt details.
            </p>
          </div>
          <div className="mt-5 pt-4 border-t border-[#E4E9E4] flex items-center justify-between text-xs font-bold text-[#202B26]">
            <span>Manage Inventory ({medicines.length} items)</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
          </div>
        </Link>
      </div>
    </PortalShell>
  );
}
