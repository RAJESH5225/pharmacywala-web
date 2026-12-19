"use client";

import React, { useMemo, useState } from "react";
import {
  FlaskConical,
  Minus,
  Pill,
  Plus,
  Search,
  Truck,
  X,
} from "lucide-react";
import { AddMedicineModal } from "@/components/AddMedicineModal";
import { PortalShell } from "@/components/PortalShell";
import { RecordPurchaseModal } from "@/components/RecordPurchaseModal";
import { getExpiryStatus } from "@/lib/expiry";
import { getSellingPrice, usePortal } from "@/lib/portal-store";

export default function AdminInventoryPage() {
  const {
    stores,
    medicines,
    labTests,
    purchases,
    updateMedicineStock,
    toggleLabTestStore,
    addLabTest,
  } = usePortal();

  const [activeTab, setActiveTab] = useState<"medicines" | "labs" | "purchases">(
    "medicines"
  );
  const [search, setSearch] = useState("");
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [expiringOnly, setExpiringOnly] = useState(false);
  const [showAddMedModal, setShowAddMedModal] = useState(false);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [showAddLabModal, setShowAddLabModal] = useState(false);

  const [labName, setLabName] = useState("");
  const [labCategory, setLabCategory] = useState("Routine Blood");
  const [labSample, setLabSample] = useState<"Blood" | "Urine" | "Swab">(
    "Blood"
  );
  const [labHours, setLabHours] = useState("12");
  const [labMrp, setLabMrp] = useState("599");
  const [labDiscount, setLabDiscount] = useState("25");

  const filteredMedicines = useMemo(() => {
    const q = search.trim().toLowerCase();
    return medicines.filter((m) => {
      const matchesSearch =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.salt.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q);
      if (!matchesSearch) return false;
      if (expiringOnly && getExpiryStatus(m.expiryDate).severity === "safe") {
        return false;
      }
      if (!lowStockOnly) return true;
      return stores.some(
        (s) => (m.stockByStore[s.id] ?? 0) <= m.lowStockThreshold
      );
    });
  }, [medicines, stores, search, lowStockOnly, expiringOnly]);

  const filteredLabs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return labTests.filter(
      (t) =>
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
    );
  }, [labTests, search]);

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
      title="Master Catalogue & 5-Store Inventory"
      subtitle="Manage medicines, salt details, lab tests, and stock across PW-BLR-01 to 05"
      allowedRoles={["owner"]}
    >
      <section className="bg-[#FFFDF5] rounded-3xl border border-[#EAE1C5] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex flex-wrap items-center gap-1.5 bg-[#FAF5DC] border border-[#EAE1C5] p-1 rounded-2xl">
            <button
              type="button"
              onClick={() => setActiveTab("medicines")}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                activeTab === "medicines"
                  ? "bg-[#B88A32] text-white"
                  : "text-[#716957] hover:text-[#302B20]"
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
                  ? "bg-[#B88A32] text-white"
                  : "text-[#716957] hover:text-[#302B20]"
              }`}
            >
              <FlaskConical className="w-3.5 h-3.5" />
              Lab Tests ({labTests.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("purchases")}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                activeTab === "purchases"
                  ? "bg-[#B88A32] text-white"
                  : "text-[#716957] hover:text-[#302B20]"
              }`}
            >
              <Truck className="w-3.5 h-3.5" />
              Purchases ({purchases.length})
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            {activeTab !== "purchases" && (
              <div className="relative w-full sm:w-52">
                <Search className="w-4 h-4 text-[#716957] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={
                    activeTab === "medicines"
                      ? "Search name, salt or category..."
                      : "Search lab test..."
                  }
                  className="pl-9 pr-3 py-2 rounded-xl border border-[#EAE1C5] bg-[#FAF5DC]/50 text-xs text-[#302B20] w-full focus:outline-none focus:ring-2 focus:ring-[#B88A32] focus:bg-[#FFFDF5]"
                />
              </div>
            )}

            {activeTab === "medicines" && (
              <>
                <button
                  type="button"
                  onClick={() => setLowStockOnly((v) => !v)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                    lowStockOnly
                      ? "bg-amber-100 border-amber-300 text-amber-900"
                      : "bg-[#FFFDF5] border-[#EAE1C5] text-[#716957] hover:bg-[#FAF5DC]"
                  }`}
                >
                  Low Stock
                </button>
                <button
                  type="button"
                  onClick={() => setExpiringOnly((v) => !v)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                    expiringOnly
                      ? "bg-red-100 border-red-300 text-red-900"
                      : "bg-[#FFFDF5] border-[#EAE1C5] text-[#716957] hover:bg-[#FAF5DC]"
                  }`}
                >
                  Expiring (≤90d)
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setShowPurchaseModal(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FAF5DC] border border-[#EAE1C5] hover:border-[#B88A32] text-[#302B20] text-xs font-semibold transition cursor-pointer"
            >
              <Truck className="w-4 h-4 text-[#B88A32]" />
              Record Purchase
            </button>

            {activeTab !== "purchases" && (
              <button
                type="button"
                onClick={() =>
                  activeTab === "medicines"
                    ? setShowAddMedModal(true)
                    : setShowAddLabModal(true)
                }
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#B88A32] hover:opacity-95 text-white text-xs font-semibold transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {activeTab === "medicines" ? "Add Medicine" : "Add Lab Test"}
              </button>
            )}
          </div>
        </div>

        {activeTab === "medicines" ? (
          <>
            {/* Mobile Card View */}
            <div className="md:hidden space-y-3">
              {filteredMedicines.map((med) => {
                const selling = getSellingPrice(med.mrp, med.discountPercent);
                const exp = getExpiryStatus(med.expiryDate);
                return (
                  <div
                    key={med.id}
                    className="rounded-2xl bg-[#FAF5DC]/50 border border-[#EAE1C5] p-3.5 space-y-3"
                  >
                    <div className="flex items-start gap-2.5">
                      {med.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={med.imageUrl}
                          alt={med.name}
                          className="h-11 w-11 rounded-xl object-cover border border-[#EAE1C5] shrink-0"
                        />
                      ) : (
                        <div className="h-11 w-11 rounded-xl bg-[#FFFDF5] border border-[#EAE1C5] flex items-center justify-center shrink-0">
                          <Pill className="w-4 h-4 text-[#B88A32]" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-bold text-sm text-[#302B20]">
                            {med.name}
                          </span>
                          {med.rxRequired && (
                            <span className="px-1.5 py-0.5 rounded bg-[#FFFDF5] border border-[#B88A32]/40 text-[10px] font-bold text-[#302B20]">
                              Rx
                            </span>
                          )}
                          <span
                            className={`px-1.5 py-0.5 rounded border text-[10px] font-semibold ${exp.badgeClass}`}
                          >
                            {exp.label}
                          </span>
                        </div>
                        <p className="text-xs text-[#716957]">
                          Salt: {med.salt}
                        </p>
                        <p className="text-xs font-bold text-[#302B20] mt-0.5">
                          ₹{selling}{" "}
                          <span className="line-through font-normal text-[#716957]">
                            ₹{med.mrp}
                          </span>{" "}
                          <span className="text-[#B88A32]">
                            ({med.discountPercent}% OFF)
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {stores.map((s) => {
                        const qty = med.stockByStore[s.id] ?? 0;
                        const isLow = qty <= med.lowStockThreshold;
                        return (
                          <div
                            key={s.id}
                            className={`rounded-xl px-2.5 py-1.5 border flex items-center justify-between ${
                              isLow
                                ? "bg-amber-50 border-amber-300 text-amber-900"
                                : "bg-[#FFFDF5] border-[#EAE1C5] text-[#302B20]"
                            }`}
                          >
                            <span className="text-[11px] font-semibold truncate mr-1">
                              {s.name.replace("PharmacyWala ", "")}
                            </span>
                            <div className="inline-flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  updateMedicineStock(med.id, s.id, qty - 5)
                                }
                                className="p-1 rounded bg-[#FAF5DC] cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="w-6 text-center text-xs font-bold tabular-nums">
                                {qty}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateMedicineStock(med.id, s.id, qty + 5)
                                }
                                className="p-1 rounded bg-[#FAF5DC] cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EAE1C5] text-[11px] font-semibold text-[#716957] uppercase tracking-wider">
                  <th className="py-3 pr-4">Medicine, Salt &amp; Expiry</th>
                  <th className="py-3 px-3">Price</th>
                  {stores.map((s) => (
                    <th key={s.id} className="py-3 px-2 text-center">
                      <span className="block text-[#302B20]">
                        {s.name.replace("PharmacyWala ", "")}
                      </span>
                      <span className="text-[10px] font-normal text-[#716957]">
                        {s.code}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE1C5]/60 text-sm">
                {filteredMedicines.map((med) => {
                  const selling = getSellingPrice(med.mrp, med.discountPercent);
                  const exp = getExpiryStatus(med.expiryDate);
                  return (
                    <tr key={med.id} className="hover:bg-[#FAF5DC]/50">
                      <td className="py-3.5 pr-4 min-w-[260px]">
                        <div className="flex items-start gap-2.5">
                          {med.imageUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={med.imageUrl}
                              alt={med.name}
                              className="h-10 w-10 rounded-xl object-cover border border-[#EAE1C5] shrink-0"
                            />
                          ) : (
                            <div className="h-10 w-10 rounded-xl bg-[#FAF5DC] border border-[#EAE1C5] flex items-center justify-center shrink-0">
                              <Pill className="w-4 h-4 text-[#B88A32]" />
                            </div>
                          )}
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-semibold text-[#302B20]">
                                {med.name}
                              </span>
                              {med.rxRequired && (
                                <span className="px-1.5 py-0.5 rounded bg-[#FAF5DC] border border-[#B88A32]/40 text-[10px] font-bold text-[#302B20]">
                                  Rx
                                </span>
                              )}
                              <span
                                className={`px-1.5 py-0.5 rounded border text-[10px] font-semibold ${exp.badgeClass}`}
                              >
                                {exp.label}
                              </span>
                            </div>
                            <p className="text-xs text-[#716957] font-medium">
                              Salt: {med.salt}
                            </p>
                            {med.description && (
                              <p className="text-[11px] text-[#716957] line-clamp-1">
                                {med.description}
                              </p>
                            )}
                            <p className="text-[11px] text-[#716957]/80">
                              {med.category} · {med.unit}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span className="font-bold text-[#302B20]">
                          ₹{selling}
                        </span>
                        <span className="text-xs text-[#716957]/70 line-through ml-1.5">
                          ₹{med.mrp}
                        </span>
                        <span className="block text-[10px] font-semibold text-[#B88A32]">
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
                                  : "bg-[#FAF5DC] border-[#EAE1C5] text-[#302B20]"
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  updateMedicineStock(med.id, s.id, qty - 5)
                                }
                                className="p-1 rounded-lg hover:bg-[#FFFDF5] cursor-pointer"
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
                                className="p-1 rounded-lg hover:bg-[#FFFDF5] cursor-pointer"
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
          </>
        ) : activeTab === "labs" ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EAE1C5] text-[11px] font-semibold text-[#716957] uppercase tracking-wider">
                  <th className="py-3 pr-4">Lab Test</th>
                  <th className="py-3 px-3">Price</th>
                  <th className="py-3 px-3">TAT</th>
                  {stores.map((s) => (
                    <th key={s.id} className="py-3 px-2 text-center text-[#302B20]">
                      {s.name.replace("PharmacyWala ", "")}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE1C5]/60 text-sm">
                {filteredLabs.map((lab) => {
                  const selling = getSellingPrice(lab.mrp, lab.discountPercent);
                  return (
                    <tr key={lab.id} className="hover:bg-[#FAF5DC]/50">
                      <td className="py-3.5 pr-4">
                        <span className="font-semibold text-[#302B20] block">
                          {lab.name}
                        </span>
                        <span className="text-xs text-[#716957]">
                          {lab.category} · {lab.sampleType} Sample
                        </span>
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span className="font-bold text-[#302B20]">
                          ₹{selling}
                        </span>
                        <span className="text-xs text-[#716957]/70 line-through ml-1.5">
                          ₹{lab.mrp}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-xs text-[#716957]">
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
                                  ? "bg-[#FAF5DC] text-[#B88A32] border border-[#B88A32]/40"
                                  : "bg-gray-100 text-[#716957] border border-[#EAE1C5]"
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
        ) : (
          <div className="space-y-2.5 text-xs">
            {purchases.length === 0 ? (
              <p className="text-[#716957] py-6 text-center">
                No supplier purchases recorded yet.
              </p>
            ) : (
              purchases.map((p) => (
                <div
                  key={p.id}
                  className="rounded-2xl bg-[#FAF5DC]/60 border border-[#EAE1C5] p-3.5 flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <span className="font-bold text-[#302B20] text-sm">
                      {p.medicineName} (+{p.quantity} units)
                    </span>
                    <p className="text-[#716957]">
                      Supplier: <strong>{p.supplierName}</strong> · Invoice{" "}
                      {p.invoiceNumber} · Store {p.storeCode}
                    </p>
                    <p className="text-[11px] text-[#716957]">
                      Batch Expiry: {p.newExpiryDate} · Recorded by {p.recordedBy}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-sm text-[#B88A32] block">
                      ₹{p.totalCost.toLocaleString("en-IN")}
                    </span>
                    <span className="text-[11px] text-[#716957]">
                      ₹{p.unitCost}/unit · {p.timestamp}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </section>

      <AddMedicineModal
        open={showAddMedModal}
        onClose={() => setShowAddMedModal(false)}
      />

      <RecordPurchaseModal
        open={showPurchaseModal}
        onClose={() => setShowPurchaseModal(false)}
      />

      {showAddLabModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-[#FFFDF5] rounded-3xl max-w-md w-full p-6 border border-[#EAE1C5]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-base text-[#302B20]">
                Add Lab Test to Catalogue
              </h3>
              <button
                type="button"
                onClick={() => setShowAddLabModal(false)}
                className="p-1.5 rounded-full bg-[#FAF5DC] border border-[#EAE1C5] cursor-pointer"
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
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE1C5] bg-[#FAF5DC]/50 text-[#302B20]"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  placeholder="Category"
                  value={labCategory}
                  onChange={(e) => setLabCategory(e.target.value)}
                  className="px-3 py-2.5 rounded-xl border border-[#EAE1C5] bg-[#FAF5DC]/50 text-[#302B20]"
                />
                <select
                  value={labSample}
                  onChange={(e) =>
                    setLabSample(e.target.value as "Blood" | "Urine" | "Swab")
                  }
                  className="px-3 py-2.5 rounded-xl border border-[#EAE1C5] bg-[#FAF5DC]/50 text-[#302B20]"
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
                  className="px-3 py-2.5 rounded-xl border border-[#EAE1C5] bg-[#FAF5DC]/50 text-[#302B20]"
                />
                <input
                  type="number"
                  min={0}
                  max={80}
                  placeholder="Disc %"
                  value={labDiscount}
                  onChange={(e) => setLabDiscount(e.target.value)}
                  className="px-3 py-2.5 rounded-xl border border-[#EAE1C5] bg-[#FAF5DC]/50 text-[#302B20]"
                />
                <input
                  type="number"
                  min={1}
                  placeholder="Report Hrs"
                  value={labHours}
                  onChange={(e) => setLabHours(e.target.value)}
                  className="px-3 py-2.5 rounded-xl border border-[#EAE1C5] bg-[#FAF5DC]/50 text-[#302B20]"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#B88A32] text-white font-semibold hover:opacity-95 cursor-pointer"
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
