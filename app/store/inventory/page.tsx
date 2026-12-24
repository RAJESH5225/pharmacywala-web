"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  Minus,
  Pill,
  Plus,
  Search,
  Truck,
} from "lucide-react";
import { AddMedicineModal } from "@/components/AddMedicineModal";
import { PortalShell } from "@/components/PortalShell";
import { RecordPurchaseModal } from "@/components/RecordPurchaseModal";
import { getExpiryStatus } from "@/lib/expiry";
import { getSellingPrice, usePortal } from "@/lib/portal-store";
import { useStoreScope } from "@/lib/use-store-scope";

export default function StoreInventoryPage() {
  const { medicines, purchases, updateMedicineStock } = usePortal();
  const { activeStore, lowStockCount } = useStoreScope();

  const [search, setSearch] = useState("");
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [expiringOnly, setExpiringOnly] = useState(false);
  const [showAddMedModal, setShowAddMedModal] = useState(false);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);

  const storePurchases = useMemo(
    () => purchases.filter((p) => p.storeId === activeStore?.id),
    [purchases, activeStore]
  );

  const storeMedicines = useMemo(() => {
    const q = search.trim().toLowerCase();
    return medicines.filter((m) => {
      const matches =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.salt.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q);
      if (!matches) return false;
      if (expiringOnly && getExpiryStatus(m.expiryDate).severity === "safe") {
        return false;
      }
      if (!lowStockOnly) return true;
      const qty = m.stockByStore[activeStore?.id ?? ""] ?? 0;
      return qty <= m.lowStockThreshold;
    });
  }, [medicines, activeStore, search, lowStockOnly, expiringOnly]);

  return (
    <PortalShell
      title="Manage Store Inventory"
      subtitle={`${activeStore?.name ?? "Store"} (${activeStore?.code ?? ""})`}
      allowedRoles={["store_manager", "owner"]}
    >
      <div className="bg-[#FFFFFF] rounded-3xl border border-[#E4E9E4] p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <div className="relative w-full sm:max-w-md">
            <Search className="w-4 h-4 text-[#7B8980] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search medicine name, salt, or category..."
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#E4E9E4] bg-[#F4F6F2]/50 text-xs text-[#202B26] focus:outline-none focus:ring-2 focus:ring-[#286653] focus:bg-[#FFFFFF]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setLowStockOnly((v) => !v)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                lowStockOnly
                  ? "bg-amber-100 border-amber-300 text-amber-900"
                  : "bg-[#F4F6F2] border-[#E4E9E4] text-[#7B8980]"
              }`}
            >
              Low Stock ({lowStockCount})
            </button>

            <button
              type="button"
              onClick={() => setExpiringOnly((v) => !v)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                expiringOnly
                  ? "bg-red-100 border-red-300 text-red-900"
                  : "bg-[#F4F6F2] border-[#E4E9E4] text-[#7B8980]"
              }`}
            >
              Expiring (≤90d)
            </button>

            <button
              type="button"
              onClick={() => setShowPurchaseModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F4F6F2] border border-[#E4E9E4] hover:border-[#286653] text-[#202B26] text-xs font-semibold cursor-pointer"
            >
              <Truck className="w-4 h-4 text-[#202B26]" />
              Record Purchase
            </button>

            <button
              type="button"
              onClick={() => setShowAddMedModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#286653] hover:opacity-95 text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Medicine
            </button>
          </div>
        </div>

        <div className="divide-y divide-[#E4E9E4]/60">
          {storeMedicines.map((med) => {
            const qty = med.stockByStore[activeStore?.id ?? ""] ?? 0;
            const isLow = qty <= med.lowStockThreshold;
            const price = getSellingPrice(med.mrp, med.discountPercent);
            const exp = getExpiryStatus(med.expiryDate);
            return (
              <div
                key={med.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4"
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  {med.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={med.imageUrl}
                      alt={med.name}
                      className="h-12 w-12 rounded-xl object-cover border border-[#E4E9E4] shrink-0"
                    />
                  ) : (
                    <div className="h-12 w-12 rounded-xl bg-[#F4F6F2] border border-[#E4E9E4] flex items-center justify-center shrink-0">
                      <Pill className="w-5 h-5 text-[#202B26]" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-[#202B26]">
                        {med.name}
                      </span>
                      {med.rxRequired && (
                        <span className="px-1.5 py-0.5 rounded bg-[#E5EEE7] border border-[#E4E9E4] text-[10px] font-bold text-[#202B26]">
                          Rx
                        </span>
                      )}
                      {isLow && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-semibold">
                          <AlertTriangle className="w-3 h-3" /> Low Stock
                        </span>
                      )}
                      <span
                        className={`px-2 py-0.5 rounded-full border text-[10px] font-semibold ${exp.badgeClass}`}
                      >
                        {exp.label}
                      </span>
                    </div>
                    <p className="text-xs text-[#7B8980] font-medium mt-0.5">
                      Salt: {med.salt}
                    </p>
                    {med.description && (
                      <p className="text-xs text-[#7B8980] mt-0.5">
                        {med.description}
                      </p>
                    )}
                    <p className="text-[11px] text-[#7B8980] mt-1">
                      <strong className="text-[#202B26]">₹{price}</strong>{" "}
                      <span className="line-through text-[#7B8980]/70">
                        ₹{med.mrp}
                      </span>{" "}
                      ({med.discountPercent}% OFF) · {med.unit} · Exp:{" "}
                      {med.expiryDate}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end sm:justify-start gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      updateMedicineStock(med.id, activeStore.id, qty - 1)
                    }
                    className="p-2 rounded-xl bg-[#F4F6F2] border border-[#E4E9E4] hover:bg-[#E4E9E4] cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span
                    className={`w-10 text-center text-sm font-bold tabular-nums ${
                      isLow ? "text-amber-700" : "text-[#202B26]"
                    }`}
                  >
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateMedicineStock(med.id, activeStore.id, qty + 1)
                    }
                    className="p-2 rounded-xl bg-[#F4F6F2] border border-[#E4E9E4] hover:bg-[#E4E9E4] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateMedicineStock(med.id, activeStore.id, qty + 10)
                    }
                    className="ml-1 px-3 py-2 rounded-xl bg-[#E5EEE7] border border-[#E4E9E4] text-xs font-bold text-[#202B26] cursor-pointer"
                  >
                    +10
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <AddMedicineModal
        open={showAddMedModal}
        onClose={() => setShowAddMedModal(false)}
        targetStoreId={activeStore?.id}
      />

      <RecordPurchaseModal
        open={showPurchaseModal}
        onClose={() => setShowPurchaseModal(false)}
        targetStoreId={activeStore?.id}
      />

      {storePurchases.length > 0 && (
        <section className="mt-6 bg-[#FFFFFF] rounded-3xl border border-[#E4E9E4] p-5">
          <h3 className="text-sm font-bold text-[#202B26] mb-3 flex items-center gap-2">
            <Truck className="w-4 h-4 text-[#202B26]" />
            Recent Supplier Purchases ({storePurchases.length})
          </h3>
          <div className="space-y-2 text-xs">
            {storePurchases.map((p) => (
              <div
                key={p.id}
                className="rounded-xl bg-[#F4F6F2]/60 border border-[#E4E9E4] p-3 flex flex-wrap justify-between gap-2"
              >
                <div>
                  <span className="font-bold text-[#202B26]">
                    {p.medicineName} (+{p.quantity})
                  </span>
                  <span className="block text-[#7B8980]">
                    {p.supplierName} · Invoice {p.invoiceNumber} · Exp:{" "}
                    {p.newExpiryDate}
                  </span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-[#202B26] block">
                    ₹{p.totalCost.toLocaleString("en-IN")}
                  </span>
                  <span className="text-[#7B8980]">{p.timestamp}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </PortalShell>
  );
}
