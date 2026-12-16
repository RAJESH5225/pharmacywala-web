"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  FlaskConical,
  IndianRupee,
  Minus,
  Package,
  Pill,
  Plus,
  Search,
  ShoppingBag,
  Store,
  X,
} from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { getSellingPrice, usePortal } from "@/lib/portal-store";
import { MedicineCategory } from "@/lib/types";

const CATEGORIES: MedicineCategory[] = [
  "Pain & Fever",
  "Diabetes Care",
  "Heart & BP",
  "Skin Care",
  "Vitamins",
  "Antibiotics",
];

export default function AdminPortalPage() {
  const {
    stores,
    medicines,
    labTests,
    orders,
    updateMedicineStock,
    addMedicine,
    toggleLabTestStore,
    addLabTest,
  } = usePortal();

  const [activeTab, setActiveTab] = useState<"medicines" | "labs">("medicines");
  const [search, setSearch] = useState("");
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [showAddMedModal, setShowAddMedModal] = useState(false);
  const [showAddLabModal, setShowAddLabModal] = useState(false);

  // Add Medicine form state
  const [medName, setMedName] = useState("");
  const [medSalt, setMedSalt] = useState("");
  const [medCategory, setMedCategory] =
    useState<MedicineCategory>("Pain & Fever");
  const [medMrp, setMedMrp] = useState("120");
  const [medDiscount, setMedDiscount] = useState("15");
  const [medUnit, setMedUnit] = useState("Strip of 10");
  const [medRx, setMedRx] = useState(false);
  const [medInitialStock, setMedInitialStock] = useState("50");

  // Add Lab Test form state
  const [labName, setLabName] = useState("");
  const [labCategory, setLabCategory] = useState("Routine Blood");
  const [labSample, setLabSample] = useState<"Blood" | "Urine" | "Swab">(
    "Blood"
  );
  const [labHours, setLabHours] = useState("12");
  const [labMrp, setLabMrp] = useState("599");
  const [labDiscount, setLabDiscount] = useState("25");

  const stats = useMemo(() => {
    const totalRevenue = stores.reduce((sum, s) => sum + s.todayRevenue, 0);
    const activeOrders = orders.filter((o) => o.status !== "delivered").length;
    const razorpayOrders = orders.filter(
      (o) => o.paymentMethod === "razorpay"
    ).length;

    let lowStockAlerts = 0;
    for (const med of medicines) {
      for (const store of stores) {
        if ((med.stockByStore[store.id] ?? 0) <= med.lowStockThreshold) {
          lowStockAlerts++;
        }
      }
    }

    return { totalRevenue, activeOrders, razorpayOrders, lowStockAlerts };
  }, [stores, orders, medicines]);

  const filteredMedicines = useMemo(() => {
    const q = search.trim().toLowerCase();
    return medicines.filter((m) => {
      const matchesSearch =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.salt.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q);
      if (!matchesSearch) return false;
      if (!lowStockOnly) return true;
      return stores.some(
        (s) => (m.stockByStore[s.id] ?? 0) <= m.lowStockThreshold
      );
    });
  }, [medicines, stores, search, lowStockOnly]);

  const filteredLabs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return labTests.filter(
      (t) =>
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
    );
  }, [labTests, search]);

  const handleAddMedicine = (e: React.FormEvent) => {
    e.preventDefault();
    const initialQty = Math.max(0, Number(medInitialStock) || 0);
    const stockByStore: Record<string, number> = {};
    for (const s of stores) {
      stockByStore[s.id] = initialQty;
    }

    addMedicine({
      name: medName.trim(),
      salt: medSalt.trim(),
      category: medCategory,
      mrp: Math.max(1, Number(medMrp) || 100),
      discountPercent: Math.min(80, Math.max(0, Number(medDiscount) || 0)),
      rxRequired: medRx,
      unit: medUnit.trim() || "Strip of 10",
      lowStockThreshold: 20,
      stockByStore,
    });

    setMedName("");
    setMedSalt("");
    setShowAddMedModal(false);
  };

  const handleAddLabTest = (e: React.FormEvent) => {
    e.preventDefault();
    const enabledByStore: Record<string, boolean> = {};
    for (const s of stores) {
      enabledByStore[s.id] = true;
    }

    addLabTest({
      name: labName.trim(),
      category: labCategory.trim() || "General",
      sampleType: labSample,
      reportHours: Math.max(1, Number(labHours) || 12),
      mrp: Math.max(1, Number(labMrp) || 499),
      discountPercent: Math.min(80, Math.max(0, Number(labDiscount) || 0)),
      homeCollectionAvailable: true,
      enabledByStore,
    });

    setLabName("");
    setShowAddLabModal(false);
  };

  return (
    <PortalShell
      title="Owner Command Center"
      subtitle="5-Store Analytics, Master Catalog & Multi-Store Inventory"
    >
      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-2xl border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500">
              Today&apos;s Revenue (5 Stores)
            </span>
            <span className="h-8 w-8 rounded-full bg-[#F5F4F0] flex items-center justify-center">
              <IndianRupee className="w-4 h-4 text-[#0284C7]" />
            </span>
          </div>
          <p className="text-2xl font-bold text-[#181920]">
            ₹{stats.totalRevenue.toLocaleString("en-IN")}
          </p>
          <p className="text-[11px] text-emerald-600 font-medium mt-1">
            Razorpay + COD combined
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500">
              Active Orders
            </span>
            <span className="h-8 w-8 rounded-full bg-[#DAD1FF] flex items-center justify-center">
              <ShoppingBag className="w-4 h-4 text-[#181920]" />
            </span>
          </div>
          <p className="text-2xl font-bold text-[#181920]">
            {stats.activeOrders}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {stats.razorpayOrders} prepaid via Razorpay
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500">
              Low-Stock Alerts
            </span>
            <span className="h-8 w-8 rounded-full bg-amber-100 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4 text-amber-700" />
            </span>
          </div>
          <p className="text-2xl font-bold text-[#181920]">
            {stats.lowStockAlerts}
          </p>
          <p className="text-[11px] text-amber-700 font-medium mt-1">
            Across 5 pharmacy locations
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500">
              Master Catalog
            </span>
            <span className="h-8 w-8 rounded-full bg-teal-50 flex items-center justify-center">
              <Package className="w-4 h-4 text-[#0B7A75]" />
            </span>
          </div>
          <p className="text-2xl font-bold text-[#181920]">
            {medicines.length + labTests.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {medicines.length} medicines · {labTests.length} lab tests
          </p>
        </div>
      </div>

      {/* 5-Store Inventory & Master Catalog Section */}
      <section className="bg-white rounded-3xl border border-gray-200 p-5 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2 bg-[#F5F4F0] p-1 rounded-2xl">
            <button
              type="button"
              onClick={() => setActiveTab("medicines")}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                activeTab === "medicines"
                  ? "bg-[#181920] text-white"
                  : "text-slate-600 hover:text-[#181920]"
              }`}
            >
              <Pill className="w-3.5 h-3.5" />
              Medicines &amp; Stock ({medicines.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("labs")}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                activeTab === "labs"
                  ? "bg-[#0B7A75] text-white"
                  : "text-slate-600 hover:text-[#181920]"
              }`}
            >
              <FlaskConical className="w-3.5 h-3.5" />
              Lab Tests ({labTests.length})
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  activeTab === "medicines"
                    ? "Search medicine or salt..."
                    : "Search lab test..."
                }
                className="pl-9 pr-3 py-2 rounded-xl border border-gray-200 bg-[#F5F6F8] text-xs w-56 focus:outline-none focus:ring-2 focus:ring-[#009DE0] focus:bg-white"
              />
            </div>

            {activeTab === "medicines" && (
              <button
                type="button"
                onClick={() => setLowStockOnly((v) => !v)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                  lowStockOnly
                    ? "bg-amber-100 border-amber-300 text-amber-900"
                    : "bg-white border-gray-200 text-slate-600 hover:bg-[#F5F4F0]"
                }`}
              >
                Low Stock Only
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                activeTab === "medicines"
                  ? setShowAddMedModal(true)
                  : setShowAddLabModal(true)
              }
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#009DE0] hover:bg-[#0284C7] text-white text-xs font-semibold transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {activeTab === "medicines" ? "Add Medicine" : "Add Lab Test"}
            </button>
          </div>
        </div>

        {activeTab === "medicines" ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 pr-4">Medicine &amp; Salt</th>
                  <th className="py-3 px-3">Price</th>
                  {stores.map((s) => (
                    <th key={s.id} className="py-3 px-2 text-center">
                      <span className="block text-[#181920]">
                        {s.name.replace("PharmacyWala ", "")}
                      </span>
                      <span className="text-[10px] font-normal text-slate-400">
                        {s.code}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {filteredMedicines.map((med) => {
                  const selling = getSellingPrice(med.mrp, med.discountPercent);
                  return (
                    <tr key={med.id} className="hover:bg-[#F5F6F8]/60">
                      <td className="py-3.5 pr-4 min-w-[220px]">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[#181920]">
                            {med.name}
                          </span>
                          {med.rxRequired && (
                            <span className="px-1.5 py-0.5 rounded bg-[#DAD1FF] border border-[#BFB2FC] text-[10px] font-bold text-[#181920]">
                              Rx
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500">
                          {med.salt} · {med.unit}
                        </p>
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span className="font-bold text-[#181920]">
                          ₹{selling}
                        </span>
                        <span className="text-xs text-slate-400 line-through ml-1.5">
                          ₹{med.mrp}
                        </span>
                        <span className="block text-[10px] font-semibold text-emerald-600">
                          {med.discountPercent}% OFF
                        </span>
                      </td>
                      {stores.map((s) => {
                        const qty = med.stockByStore[s.id] ?? 0;
                        const isLow = qty <= med.lowStockThreshold;
                        return (
                          <td key={s.id} className="py-3.5 px-2 text-center">
                            <div
                              className={`inline-flex items-center gap-1 rounded-xl px-1.5 py-1 border ${
                                isLow
                                  ? "bg-amber-50 border-amber-300 text-amber-900"
                                  : "bg-[#F5F6F8] border-gray-200 text-[#181920]"
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  updateMedicineStock(med.id, s.id, qty - 5)
                                }
                                className="p-1 rounded-lg hover:bg-white cursor-pointer"
                                title="Decrease by 5"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="w-8 text-xs font-bold tabular-nums">
                                {qty}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateMedicineStock(med.id, s.id, qty + 5)
                                }
                                className="p-1 rounded-lg hover:bg-white cursor-pointer"
                                title="Increase by 5"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 pr-4">Lab Test</th>
                  <th className="py-3 px-3">Price</th>
                  <th className="py-3 px-3">TAT</th>
                  {stores.map((s) => (
                    <th key={s.id} className="py-3 px-2 text-center">
                      {s.name.replace("PharmacyWala ", "")}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {filteredLabs.map((lab) => {
                  const selling = getSellingPrice(lab.mrp, lab.discountPercent);
                  return (
                    <tr key={lab.id} className="hover:bg-[#F5F6F8]/60">
                      <td className="py-3.5 pr-4">
                        <span className="font-semibold text-[#181920] block">
                          {lab.name}
                        </span>
                        <span className="text-xs text-slate-500">
                          {lab.category} · {lab.sampleType} Sample
                        </span>
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span className="font-bold text-[#181920]">
                          ₹{selling}
                        </span>
                        <span className="text-xs text-slate-400 line-through ml-1.5">
                          ₹{lab.mrp}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-xs text-slate-600">
                        {lab.reportHours} hrs
                      </td>
                      {stores.map((s) => {
                        const enabled = Boolean(lab.enabledByStore[s.id]);
                        return (
                          <td key={s.id} className="py-3.5 px-2 text-center">
                            <button
                              type="button"
                              onClick={() => toggleLabTestStore(lab.id, s.id)}
                              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition cursor-pointer ${
                                enabled
                                  ? "bg-teal-50 text-[#0B7A75] border border-teal-200"
                                  : "bg-gray-100 text-slate-400 border border-gray-200"
                              }`}
                            >
                              {enabled ? "Active" : "Paused"}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 5-Store Cards */}
      <section>
        <h2 className="text-sm font-bold text-[#181920] mb-3 flex items-center gap-2">
          <Store className="w-4 h-4 text-[#0284C7]" />
          5 PharmacyWala Stores
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {stores.map((store) => {
            const storeOrders = orders.filter((o) => o.storeId === store.id);
            return (
              <div
                key={store.id}
                className="bg-white rounded-2xl border border-gray-200 p-4 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-bold text-[#0284C7]">
                      {store.code}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700">
                      Open
                    </span>
                  </div>
                  <h3 className="font-bold text-[#181920] text-sm">
                    {store.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {store.street} · {store.pincode}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-slate-400 block">Manager</span>
                    <span className="font-semibold text-[#181920]">
                      {store.managerName}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 block">
                      Today ({storeOrders.length} orders)
                    </span>
                    <span className="font-bold text-[#181920]">
                      ₹{store.todayRevenue.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Add Medicine Modal */}
      {showAddMedModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-base text-[#181920]">
                Add Medicine to Master Catalog
              </h3>
              <button
                type="button"
                onClick={() => setShowAddMedModal(false)}
                className="p-1.5 rounded-full bg-[#F5F4F0] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddMedicine} className="space-y-3 text-sm">
              <input
                required
                placeholder="Medicine Name (e.g. Crocin Advance)"
                value={medName}
                onChange={(e) => setMedName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-[#F5F6F8]"
              />
              <input
                required
                placeholder="Salt / Composition"
                value={medSalt}
                onChange={(e) => setMedSalt(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-[#F5F6F8]"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={medCategory}
                  onChange={(e) =>
                    setMedCategory(e.target.value as MedicineCategory)
                  }
                  className="px-3 py-2.5 rounded-xl border border-gray-200 bg-[#F5F6F8]"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  placeholder="Pack Unit"
                  value={medUnit}
                  onChange={(e) => setMedUnit(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl border border-gray-200 bg-[#F5F6F8]"
                />
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <input
                  type="number"
                  min={1}
                  placeholder="MRP ₹"
                  value={medMrp}
                  onChange={(e) => setMedMrp(e.target.value)}
                  className="px-3 py-2.5 rounded-xl border border-gray-200 bg-[#F5F6F8]"
                />
                <input
                  type="number"
                  min={0}
                  max={80}
                  placeholder="Disc %"
                  value={medDiscount}
                  onChange={(e) => setMedDiscount(e.target.value)}
                  className="px-3 py-2.5 rounded-xl border border-gray-200 bg-[#F5F6F8]"
                />
                <input
                  type="number"
                  min={0}
                  placeholder="Init Stock"
                  value={medInitialStock}
                  onChange={(e) => setMedInitialStock(e.target.value)}
                  className="px-3 py-2.5 rounded-xl border border-gray-200 bg-[#F5F6F8]"
                />
              </div>
              <label className="flex items-center gap-2 text-xs font-medium text-[#181920] pt-1">
                <input
                  type="checkbox"
                  checked={medRx}
                  onChange={(e) => setMedRx(e.target.checked)}
                />
                Prescription Required (Rx)
              </label>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#181920] text-white font-semibold hover:bg-black cursor-pointer"
              >
                Save to All 5 Stores
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Add Lab Test Modal */}
      {showAddLabModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-base text-[#181920]">
                Add Lab Test to Catalog
              </h3>
              <button
                type="button"
                onClick={() => setShowAddLabModal(false)}
                className="p-1.5 rounded-full bg-[#F5F4F0] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddLabTest} className="space-y-3 text-sm">
              <input
                required
                placeholder="Lab Test Name (e.g. Lipid Profile)"
                value={labName}
                onChange={(e) => setLabName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-[#F5F6F8]"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  placeholder="Category"
                  value={labCategory}
                  onChange={(e) => setLabCategory(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl border border-gray-200 bg-[#F5F6F8]"
                />
                <select
                  value={labSample}
                  onChange={(e) =>
                    setLabSample(e.target.value as "Blood" | "Urine" | "Swab")
                  }
                  className="px-3 py-2.5 rounded-xl border border-gray-200 bg-[#F5F6F8]"
                >
                  <option value="Blood">Blood Sample</option>
                  <option value="Urine">Urine Sample</option>
                  <option value="Swab">Swab Sample</option>
                </select>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <input
                  type="number"
                  min={1}
                  placeholder="MRP ₹"
                  value={labMrp}
                  onChange={(e) => setLabMrp(e.target.value)}
                  className="px-3 py-2.5 rounded-xl border border-gray-200 bg-[#F5F6F8]"
                />
                <input
                  type="number"
                  min={0}
                  max={80}
                  placeholder="Disc %"
                  value={labDiscount}
                  onChange={(e) => setLabDiscount(e.target.value)}
                  className="px-3 py-2.5 rounded-xl border border-gray-200 bg-[#F5F6F8]"
                />
                <input
                  type="number"
                  min={1}
                  placeholder="Report Hrs"
                  value={labHours}
                  onChange={(e) => setLabHours(e.target.value)}
                  className="px-3 py-2.5 rounded-xl border border-gray-200 bg-[#F5F6F8]"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#0B7A75] text-white font-semibold hover:opacity-95 cursor-pointer"
              >
                Add Lab Test
              </button>
            </form>
          </div>
        </div>
      )}
    </PortalShell>
  );
}
