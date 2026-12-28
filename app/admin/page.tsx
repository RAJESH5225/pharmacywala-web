"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Clock,
  FileSpreadsheet,
  IndianRupee,
  Package,
  Plus,
  ShoppingBag,
  Store,
  Users,
  X,
} from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { getExpiryStatus } from "@/lib/expiry";
import { SALES_SERIES } from "@/lib/mock-data";
import { usePortal } from "@/lib/portal-store";

function buildSmoothPath(pts: { x: number; y: number }[]): string {
  if (pts.length === 0) return "";
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const midX = (p0.x + p1.x) / 2;
    d += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

export default function AdminDashboardPage() {
  const {
    stores,
    medicines,
    labTests,
    orders,
    staff,
    inventoryLogs,
    transactions,
    toggleStoreOpen,
    addStore,
    addStaffMember,
  } = usePortal();

  const [salesPeriod, setSalesPeriod] = useState<"daily" | "weekly" | "monthly">(
    "daily"
  );
  const [selectedBarIdx, setSelectedBarIdx] = useState<number | null>(null);
  const [showAddStoreModal, setShowAddStoreModal] = useState(false);
  const [storeName, setStoreName] = useState("");
  const [storeCode, setStoreCode] = useState("");
  const [storeStreet, setStoreStreet] = useState("");
  const [storePincode, setStorePincode] = useState("");
  const [storePhone, setStorePhone] = useState("+91 ");
  const [mgrName, setMgrName] = useState("");
  const [mgrEmail, setMgrEmail] = useState("");
  const [mgrPassword, setMgrPassword] = useState("Store@123");

  const handleAddStore = (e: React.FormEvent) => {
    e.preventDefault();
    const newStoreId = addStore({
      name: storeName.trim(),
      code: storeCode.trim().toUpperCase(),
      street: storeStreet.trim(),
      pincode: storePincode.trim(),
      phone: storePhone.trim(),
      managerName: mgrName.trim(),
      managerEmail: mgrEmail.trim().toLowerCase(),
    });
    if (mgrEmail.trim()) {
      addStaffMember({
        name: mgrName.trim(),
        email: mgrEmail.trim().toLowerCase(),
        password: mgrPassword.trim() || "Store@123",
        phone: storePhone.trim(),
        role: "store_manager",
        storeId: newStoreId,
        active: true,
      });
    }
    setStoreName("");
    setStoreCode("");
    setStoreStreet("");
    setStorePincode("");
    setMgrName("");
    setMgrEmail("");
    setShowAddStoreModal(false);
  };

  const stats = useMemo(() => {
    const totalRevenue = stores.reduce((sum, s) => sum + s.todayRevenue, 0);
    const totalOrders = orders.length;
    const activeOrders = orders.filter(
      (o) => o.status !== "delivered" && o.status !== "cancelled"
    ).length;
    const razorpayOrders = orders.filter(
      (o) => o.paymentMethod === "razorpay"
    ).length;
    const codOrders = orders.filter((o) => o.paymentMethod === "cod").length;

    let lowStockAlerts = 0;
    let expiringAlerts = 0;
    for (const med of medicines) {
      const exp = getExpiryStatus(med.expiryDate);
      if (
        exp.severity === "expired" ||
        exp.severity === "critical" ||
        exp.severity === "warning"
      ) {
        expiringAlerts++;
      }
      for (const store of stores) {
        if ((med.stockByStore[store.id] ?? 0) <= med.lowStockThreshold) {
          lowStockAlerts++;
        }
      }
    }

    return {
      totalRevenue,
      totalOrders,
      activeOrders,
      razorpayOrders,
      codOrders,
      lowStockAlerts,
      expiringAlerts,
    };
  }, [stores, orders, medicines]);

  const activeSalesSeries = SALES_SERIES[salesPeriod];
  const periodTotals = useMemo(() => {
    const razorpay = activeSalesSeries.reduce((s, d) => s + d.razorpay, 0);
    const cod = activeSalesSeries.reduce((s, d) => s + d.cod, 0);
    const ordersCount = activeSalesSeries.reduce((s, d) => s + d.orders, 0);
    const maxVal = Math.max(
      ...activeSalesSeries.map((d) => d.razorpay + d.cod),
      1
    );
    return { razorpay, cod, total: razorpay + cod, ordersCount, maxVal };
  }, [activeSalesSeries]);

  return (
    <PortalShell
      title="Owner Dashboard — Jaipur"
      subtitle={`${stores.length}-Store Analytics, Store Performance & Operations Overview`}
      allowedRoles={["owner"]}
    >
      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <div className="bg-[#FFFFFF] rounded-2xl border border-[#E4E9E4] p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-[#7B8980]">
              Combined Revenue ({stores.length} Stores)
            </span>
            <span className="h-8 w-8 rounded-full bg-[#F4F6F2] border border-[#E4E9E4] flex items-center justify-center">
              <IndianRupee className="w-4 h-4 text-[#202B26]" />
            </span>
          </div>
          <p className="text-2xl font-bold text-[#202B26]">
            ₹{stats.totalRevenue.toLocaleString("en-IN")}
          </p>
          <p className="text-[11px] text-[#E5EEE7] font-semibold mt-1">
            Jaipur Operations Today
          </p>
        </div>

        <div className="bg-[#FFFFFF] rounded-2xl border border-[#E4E9E4] p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-[#7B8980]">
              Orders (Active / Total)
            </span>
            <span className="h-8 w-8 rounded-full bg-[#F4F6F2] border border-[#E4E9E4] flex items-center justify-center">
              <ShoppingBag className="w-4 h-4 text-[#202B26]" />
            </span>
          </div>
          <p className="text-2xl font-bold text-[#202B26]">
            {stats.activeOrders} / {stats.totalOrders}
          </p>
          <p className="text-[11px] text-[#7B8980] mt-1">
            {stats.razorpayOrders} Razorpay · {stats.codOrders} COD
          </p>
        </div>

        <div className="bg-[#FFFFFF] rounded-2xl border border-[#E4E9E4] p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-[#7B8980]">
              Low-Stock Alerts
            </span>
            <span className="h-8 w-8 rounded-full bg-[#E6A23C]/15 border border-[#E6A23C]/30 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4 text-[#E6A23C]" />
            </span>
          </div>
          <p className="text-2xl font-bold text-[#202B26]">
            {stats.lowStockAlerts}
          </p>
          <p className="text-[11px] text-[#E6A23C] font-semibold mt-1">
            Across {stores.length} Jaipur stores
          </p>
        </div>

        <div className="bg-[#FFFFFF] rounded-2xl border border-[#E4E9E4] p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-[#7B8980]">
              Expiry &amp; Catalogue
            </span>
            <span className="h-8 w-8 rounded-full bg-[#D65D59]/15 border border-[#D65D59]/30 flex items-center justify-center">
              <Clock className="w-4 h-4 text-[#D65D59]" />
            </span>
          </div>
          <p className="text-2xl font-bold text-[#202B26]">
            {stats.expiringAlerts} Expiring
          </p>
          <p className="text-[11px] text-[#7B8980] mt-1">
            {medicines.length} meds · {labTests.length} lab tests
          </p>
        </div>
      </div>

      {/* Sales Analytics: Daily / Weekly / Monthly */}
      <section className="bg-[#FFFFFF] rounded-3xl border border-[#E4E9E4] p-5 sm:p-6 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-base font-bold text-[#202B26] flex items-center gap-2">
              <span className="h-8 w-8 rounded-xl bg-[#F4F6F2] border border-[#E4E9E4] flex items-center justify-center">
                <BarChart3 className="w-4 h-4 text-[#202B26]" />
              </span>
              Sales Analytics (All {stores.length} Stores)
            </h2>
            <p className="text-xs text-[#7B8980] mt-0.5">
              Tap or hover any point to inspect Razorpay vs COD breakdown
            </p>
          </div>

          <div className="flex items-center gap-1 bg-[#F4F6F2] border border-[#E4E9E4] p-1 rounded-2xl">
            {(["daily", "weekly", "monthly"] as const).map((period) => (
              <button
                key={period}
                type="button"
                onClick={() => {
                  setSalesPeriod(period);
                  setSelectedBarIdx(null);
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold capitalize cursor-pointer transition ${
                  salesPeriod === period
                    ? "bg-[#286653] text-white"
                    : "text-[#7B8980] hover:text-[#202B26]"
                }`}
              >
                {period}
              </button>
            ))}
          </div>
        </div>

        {/* Period Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
          <div className="rounded-2xl bg-[#F4F6F2] border border-[#E4E9E4] p-3.5 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-medium text-[#7B8980] block">
                Period Revenue
              </span>
              <span className="text-lg font-bold text-[#202B26] tabular-nums">
                ₹{periodTotals.total.toLocaleString("en-IN")}
              </span>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#E5EEE7]/15 text-[#E5EEE7] text-[11px] font-bold">
              {periodTotals.ordersCount.toLocaleString("en-IN")} orders
            </span>
          </div>

          <div className="rounded-2xl bg-[#F4F6F2] border border-[#E4E9E4] p-3.5 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-medium text-[#7B8980] flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#286653]" />
                Razorpay Prepaid
              </span>
              <span className="text-lg font-bold text-[#202B26] tabular-nums">
                ₹{periodTotals.razorpay.toLocaleString("en-IN")}
              </span>
            </div>
            <span className="text-xs font-bold text-[#202B26]">
              {Math.round((periodTotals.razorpay / periodTotals.total) * 100)}%
            </span>
          </div>

          <div className="rounded-2xl bg-[#F4F6F2] border border-[#E4E9E4] p-3.5 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-medium text-[#7B8980] flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#E5EEE7]" />
                Cash on Delivery
              </span>
              <span className="text-lg font-bold text-[#202B26] tabular-nums">
                ₹{periodTotals.cod.toLocaleString("en-IN")}
              </span>
            </div>
            <span className="text-xs font-bold text-[#E5EEE7]">
              {Math.round((periodTotals.cod / periodTotals.total) * 100)}%
            </span>
          </div>
        </div>

        {/* Selected Point Detail Strip */}
        {(() => {
          const idx =
            selectedBarIdx !== null && activeSalesSeries[selectedBarIdx]
              ? selectedBarIdx
              : activeSalesSeries.length - 1;
          const focused = activeSalesSeries[idx];
          const focusedTotal = focused.razorpay + focused.cod;
          return (
            <div className="mb-3 rounded-2xl bg-[#F4F6F2]/60 border border-[#E4E9E4] px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[#202B26]">
                {focused.label}: ₹{focusedTotal.toLocaleString("en-IN")} (
                {focused.orders} orders)
              </span>
              <span className="text-[#7B8980]">
                Razorpay ₹{focused.razorpay.toLocaleString("en-IN")} · COD ₹
                {focused.cod.toLocaleString("en-IN")}
              </span>
            </div>
          );
        })()}

        {/* Line & Area Graph + 5-Store Share */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 rounded-2xl bg-[#F4F6F2]/45 border border-[#E4E9E4] p-4 flex flex-col justify-between">
            {(() => {
              const W = 640;
              const H = 215;
              const padX = 42;
              const padTop = 32;
              const padBottom = 28;
              const plotW = W - padX * 2;
              const plotH = H - padTop - padBottom;
              const count = activeSalesSeries.length;
              const activeIdx =
                selectedBarIdx !== null && activeSalesSeries[selectedBarIdx]
                  ? selectedBarIdx
                  : count - 1;

              const points = activeSalesSeries.map((pt, i) => {
                const total = pt.razorpay + pt.cod;
                const x =
                  count > 1 ? padX + (i / (count - 1)) * plotW : padX + plotW / 2;
                const yTotal =
                  padTop + plotH - (total / periodTotals.maxVal) * plotH;
                const yRzp =
                  padTop + plotH - (pt.razorpay / periodTotals.maxVal) * plotH;
                return { ...pt, total, x, yTotal, yRzp, i };
              });

              const totalLinePath = buildSmoothPath(
                points.map((p) => ({ x: p.x, y: p.yTotal }))
              );
              const areaPath = `${totalLinePath} L ${
                points[points.length - 1].x
              } ${padTop + plotH} L ${points[0].x} ${padTop + plotH} Z`;
              const rzpLinePath = buildSmoothPath(
                points.map((p) => ({ x: p.x, y: p.yRzp }))
              );
              const activePt = points[activeIdx];
              const tooltipW = 74;
              const tooltipX = Math.min(
                Math.max(activePt.x - tooltipW / 2, padX),
                W - padX - tooltipW
              );
              const tooltipY = Math.max(4, activePt.yTotal - 30);

              return (
                <div className="w-full">
                  <svg
                    viewBox={`0 0 ${W} ${H}`}
                    className="w-full h-56 overflow-visible select-none"
                    role="img"
                    aria-label="Sales analytics line graph"
                  >
                    <defs>
                      <linearGradient
                        id="pwSalesArea"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#E5EEE7"
                          stopOpacity="0.5"
                        />
                        <stop
                          offset="100%"
                          stopColor="#E5EEE7"
                          stopOpacity="0.0"
                        />
                      </linearGradient>
                    </defs>

                    {[0, 0.5, 1].map((ratio) => {
                      const y = padTop + plotH * (1 - ratio);
                      const val = Math.round(
                        (periodTotals.maxVal * ratio) / 1000
                      );
                      return (
                        <g key={ratio}>
                          <line
                            x1={padX}
                            y1={y}
                            x2={W - padX}
                            y2={y}
                            stroke="#E4E9E4"
                            strokeDasharray={ratio === 0 ? undefined : "4 4"}
                            strokeWidth="1"
                          />
                          <text
                            x={padX - 8}
                            y={y + 3}
                            textAnchor="end"
                            className="fill-[#7B8980] text-[10px]"
                          >
                            ₹{val}k
                          </text>
                        </g>
                      );
                    })}

                    <path d={areaPath} fill="url(#pwSalesArea)" />

                    <path
                      d={rzpLinePath}
                      fill="none"
                      stroke="#7B8980"
                      strokeWidth="2"
                      strokeDasharray="5 4"
                      strokeLinecap="round"
                    />

                    <path
                      d={totalLinePath}
                      fill="none"
                      stroke="#286653"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />

                    <line
                      x1={activePt.x}
                      y1={padTop}
                      x2={activePt.x}
                      y2={padTop + plotH}
                      stroke="#286653"
                      strokeOpacity="0.2"
                      strokeDasharray="3 3"
                    />

                    {/* Floating Value Pill */}
                    <g>
                      <rect
                        x={tooltipX}
                        y={tooltipY}
                        width={tooltipW}
                        height={22}
                        rx={8}
                        fill="#286653"
                      />
                      <text
                        x={tooltipX + tooltipW / 2}
                        y={tooltipY + 14.5}
                        textAnchor="middle"
                        className="fill-[#FFFFFF] text-[10px] font-bold"
                      >
                        ₹{Math.round(activePt.total / 1000)}k
                      </text>
                    </g>

                    {points.map((p) => {
                      const isSel = p.i === activeIdx;
                      return (
                        <g
                          key={p.label}
                          onMouseEnter={() => setSelectedBarIdx(p.i)}
                          onClick={() => setSelectedBarIdx(p.i)}
                          className="cursor-pointer"
                        >
                          <circle
                            cx={p.x}
                            cy={p.yTotal}
                            r={18}
                            fill="transparent"
                          />
                          {isSel && (
                            <circle
                              cx={p.x}
                              cy={p.yTotal}
                              r={10}
                              fill="#E5EEE7"
                              fillOpacity="0.45"
                            />
                          )}
                          <circle
                            cx={p.x}
                            cy={p.yTotal}
                            r={isSel ? 5.5 : 3.5}
                            fill={isSel ? "#E5EEE7" : "#FFFFFF"}
                            stroke="#286653"
                            strokeWidth={isSel ? 2.5 : 2}
                          />
                          <text
                            x={p.x}
                            y={H - 6}
                            textAnchor="middle"
                            className={`text-[11px] ${
                              isSel
                                ? "fill-[#202B26] font-bold"
                                : "fill-[#7B8980]"
                            }`}
                          >
                            {p.label}
                          </text>
                        </g>
                      );
                    })}
                  </svg>

                  <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#7B8980] mt-2 pt-2.5 border-t border-[#E4E9E4]">
                    <div className="flex items-center gap-4">
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#202B26]">
                        <span className="h-0.5 w-4 bg-[#286653] inline-block rounded-full" />
                        Total Revenue
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-0.5 w-4 border-t-2 border-dashed border-[#7B8980] inline-block" />
                        Razorpay Prepaid
                      </span>
                    </div>
                    <span className="text-[10px]">
                      Click or hover points for details
                    </span>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* 5-Store Today Share */}
          <div className="lg:col-span-4 rounded-2xl bg-[#F4F6F2] border border-[#E4E9E4] p-3.5 space-y-2.5">
            <span className="text-xs font-bold text-[#202B26] block">
              Store Share (Today)
            </span>
            {stores.map((s) => {
              const pct =
                stats.totalRevenue > 0
                  ? Math.round((s.todayRevenue / stats.totalRevenue) * 100)
                  : 0;
              return (
                <div key={s.id} className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="font-semibold text-[#202B26] truncate pr-2">
                      {s.name.replace("PHARMACYWALA'S ", "")}
                    </span>
                    <span className="text-[#7B8980] tabular-nums shrink-0">
                      ₹{s.todayRevenue.toLocaleString("en-IN")} ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#E4E9E4] overflow-hidden">
                    <div
                      style={{ width: `${Math.max(8, pct)}%` }}
                      className="h-full rounded-full bg-[#286653]"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Quick Action Cards to Separate Inventory, Staff & Audit Screens */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
        <Link
          href="/admin/inventory"
          className="group bg-[#FFFFFF] rounded-3xl border border-[#E4E9E4] p-6 hover:border-[#286653] transition flex flex-col justify-between"
        >
          <div>
            <div className="h-11 w-11 rounded-2xl bg-[#F4F6F2] border border-[#E4E9E4] flex items-center justify-center mb-4">
              <Package className="w-5 h-5 text-[#202B26]" />
            </div>
            <h2 className="text-base font-bold text-[#202B26]">
              Manage Store Inventory
            </h2>
            <p className="text-xs text-[#7B8980] mt-1">
              Add medicines with photo, description &amp; salt details, adjust
              stock across all {stores.length} stores, and manage lab tests.
            </p>
          </div>
          <div className="mt-5 pt-4 border-t border-[#E4E9E4] flex items-center justify-between text-xs font-bold text-[#202B26]">
            <span>
              {medicines.length} meds · {stats.lowStockAlerts} low stock
            </span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
          </div>
        </Link>

        <Link
          href="/admin/staff"
          className="group bg-[#FFFFFF] rounded-3xl border border-[#E4E9E4] p-6 hover:border-[#286653] transition flex flex-col justify-between"
        >
          <div>
            <div className="h-11 w-11 rounded-2xl bg-[#F4F6F2] border border-[#E4E9E4] flex items-center justify-center mb-4">
              <Users className="w-5 h-5 text-[#202B26]" />
            </div>
            <h2 className="text-base font-bold text-[#202B26]">
              Staff &amp; Passwords
            </h2>
            <p className="text-xs text-[#7B8980] mt-1">
              Manage Store Manager &amp; Delivery Partner accounts and update
              their login passwords from the upper level.
            </p>
          </div>
          <div className="mt-5 pt-4 border-t border-[#E4E9E4] flex items-center justify-between text-xs font-bold text-[#202B26]">
            <span>{staff.length - 1} staff accounts</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
          </div>
        </Link>

        <Link
          href="/admin/audit"
          className="group bg-[#FFFFFF] rounded-3xl border border-[#E4E9E4] p-6 hover:border-[#286653] transition flex flex-col justify-between"
        >
          <div>
            <div className="h-11 w-11 rounded-2xl bg-[#F4F6F2] border border-[#E4E9E4] flex items-center justify-center mb-4">
              <FileSpreadsheet className="w-5 h-5 text-[#202B26]" />
            </div>
            <h2 className="text-base font-bold text-[#202B26]">
              Audit Logs &amp; Transactions
            </h2>
            <p className="text-xs text-[#7B8980] mt-1">
              Inspect inventory adjustment history, order status changes,
              Razorpay/COD settlements, and customer notifications.
            </p>
          </div>
          <div className="mt-5 pt-4 border-t border-[#E4E9E4] flex items-center justify-between text-xs font-bold text-[#202B26]">
            <span>
              {transactions.length} txns · {inventoryLogs.length} stock edits
            </span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
          </div>
        </Link>
      </div>

      {/* PHARMACYWALA'S Stores */}
      <section>
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 className="text-sm font-bold text-[#202B26] flex items-center gap-2">
            <Store className="w-4 h-4 text-[#202B26]" />
            PHARMACYWALA&apos;S Stores ({stores.length})
          </h2>
          <button
            type="button"
            onClick={() => setShowAddStoreModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#286653] hover:bg-[#286653] text-white text-xs font-semibold transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add New Store
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {stores.map((store) => {
            const storeOrders = orders.filter((o) => o.storeId === store.id);
            return (
              <div
                key={store.id}
                className="bg-[#FFFFFF] rounded-2xl border border-[#E4E9E4] p-4 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-bold text-[#202B26]">
                      {store.code}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleStoreOpen(store.id)}
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer ${
                        store.isOpen
                          ? "bg-[#E5EEE7]/15 text-[#E5EEE7] border border-[#E5EEE7]/30"
                          : "bg-[#DC5555]/15 text-[#DC5555] border border-[#DC5555]/30"
                      }`}
                    >
                      {store.isOpen ? "Open" : "Closed"}
                    </button>
                  </div>
                  <h3 className="font-bold text-[#202B26] text-sm">
                    {store.name}
                  </h3>
                  <p className="text-xs text-[#7B8980] mt-0.5">
                    {store.street} · PIN {store.pincode}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#E4E9E4] flex items-center justify-between text-xs">
                  <div>
                    <span className="text-[#7B8980] block">Manager</span>
                    <span className="font-semibold text-[#202B26]">
                      {store.managerName}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[#7B8980] block">
                      Today ({storeOrders.length} orders)
                    </span>
                    <span className="font-bold text-[#202B26]">
                      ₹{store.todayRevenue.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {showAddStoreModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#FFFFFF] rounded-3xl max-w-md w-full p-6 border border-[#E4E9E4] my-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-base text-[#202B26]">
                Add New Store &amp; Register Manager
              </h3>
              <button
                type="button"
                onClick={() => setShowAddStoreModal(false)}
                className="p-1.5 rounded-full bg-[#F4F6F2] border border-[#E4E9E4] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddStore} className="space-y-3 text-sm">
              <div className="grid grid-cols-3 gap-2.5">
                <input
                  required
                  placeholder="Store Name"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className="col-span-2 px-3.5 py-2.5 rounded-xl border border-[#E4E9E4] bg-[#F4F6F2] text-[#202B26]"
                />
                <input
                  required
                  placeholder="PW-JPR-04"
                  value={storeCode}
                  onChange={(e) => setStoreCode(e.target.value)}
                  className="px-3 py-2.5 rounded-xl border border-[#E4E9E4] bg-[#F4F6F2] text-[#202B26]"
                />
              </div>
              <input
                required
                placeholder="Street Address, Jaipur"
                value={storeStreet}
                onChange={(e) => setStoreStreet(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E9E4] bg-[#F4F6F2] text-[#202B26]"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  required
                  maxLength={6}
                  placeholder="6-Digit PIN"
                  value={storePincode}
                  onChange={(e) =>
                    setStorePincode(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  className="px-3.5 py-2.5 rounded-xl border border-[#E4E9E4] bg-[#F4F6F2] text-[#202B26]"
                />
                <input
                  required
                  placeholder="+91 XXXXX XXXXX"
                  value={storePhone}
                  onChange={(e) => setStorePhone(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl border border-[#E4E9E4] bg-[#F4F6F2] text-[#202B26]"
                />
              </div>
              <p className="text-xs font-bold text-[#7B8980] pt-1">
                Assign Store Manager Login
              </p>
              <input
                required
                placeholder="Manager Full Name"
                value={mgrName}
                onChange={(e) => setMgrName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E9E4] bg-[#F4F6F2] text-[#202B26]"
              />
              <input
                type="email"
                required
                placeholder="Manager Email ID"
                value={mgrEmail}
                onChange={(e) => setMgrEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E9E4] bg-[#F4F6F2] text-[#202B26]"
              />
              <input
                required
                minLength={6}
                placeholder="Manager Password (min 6 chars)"
                value={mgrPassword}
                onChange={(e) => setMgrPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E9E4] bg-[#F4F6F2] text-[#202B26]"
              />
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#286653] hover:bg-[#286653] text-white font-semibold transition cursor-pointer"
              >
                Create Store &amp; Manager Account
              </button>
            </form>
          </div>
        </div>
      )}
    </PortalShell>
  );
}
