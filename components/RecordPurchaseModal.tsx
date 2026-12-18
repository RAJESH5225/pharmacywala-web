"use client";

import React, { useState } from "react";
import { Truck, X } from "lucide-react";
import { usePortal } from "@/lib/portal-store";

interface RecordPurchaseModalProps {
  open: boolean;
  onClose: () => void;
  /** When set, locks purchase to this store; otherwise Owner can choose any store. */
  targetStoreId?: string;
}

/** Shared modal for Owner and Store Manager to record supplier stock purchases. */
export function RecordPurchaseModal({
  open,
  onClose,
  targetStoreId,
}: RecordPurchaseModalProps) {
  const { stores, medicines, recordPurchase } = usePortal();

  const [supplierName, setSupplierName] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [storeId, setStoreId] = useState(
    targetStoreId ?? stores[0]?.id ?? "store-1"
  );
  const [medicineId, setMedicineId] = useState(medicines[0]?.id ?? "med-1");
  const [quantity, setQuantity] = useState("25");
  const [unitCost, setUnitCost] = useState("85");
  const [newExpiryDate, setNewExpiryDate] = useState("2028-06-30");

  if (!open) return null;

  const effectiveStoreId = targetStoreId ?? storeId;
  const qtyNum = Math.max(1, Number(quantity) || 1);
  const costNum = Math.max(1, Number(unitCost) || 1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    recordPurchase({
      supplierName,
      invoiceNumber,
      storeId: effectiveStoreId,
      medicineId,
      quantity: qtyNum,
      unitCost: costNum,
      newExpiryDate,
    });
    setSupplierName("");
    setInvoiceNumber("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#FFFDF5] rounded-3xl max-w-md w-full p-6 border border-[#EAE1C5] my-auto">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Truck className="w-5 h-5 text-[#B88A32]" />
            <div>
              <h3 className="font-bold text-base text-[#302B20]">
                Record Supplier Purchase
              </h3>
              <p className="text-xs text-[#716957]">
                Auto-adds stock, updates expiry &amp; logs audit entry
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-[#FAF5DC] border border-[#EAE1C5] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-sm">
          <input
            required
            placeholder="Supplier Name (e.g. MedLife Distributors)"
            value={supplierName}
            onChange={(e) => setSupplierName(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE1C5] bg-[#FAF5DC]/50 text-[#302B20]"
          />

          <input
            required
            placeholder="Supplier Invoice # (e.g. INV-8920)"
            value={invoiceNumber}
            onChange={(e) => setInvoiceNumber(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE1C5] bg-[#FAF5DC]/50 text-[#302B20]"
          />

          {!targetStoreId && (
            <select
              value={storeId}
              onChange={(e) => setStoreId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#EAE1C5] bg-[#FAF5DC]/50 text-[#302B20]"
            >
              {stores.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.code})
                </option>
              ))}
            </select>
          )}

          <select
            value={medicineId}
            onChange={(e) => setMedicineId(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-[#EAE1C5] bg-[#FAF5DC]/50 text-[#302B20]"
          >
            {medicines.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.unit})
              </option>
            ))}
          </select>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs text-[#716957] mb-1">
                Quantity Purchased
              </label>
              <input
                type="number"
                min={1}
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#EAE1C5] bg-[#FAF5DC]/50 text-[#302B20]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#716957] mb-1">
                Unit Cost (₹)
              </label>
              <input
                type="number"
                min={1}
                required
                value={unitCost}
                onChange={(e) => setUnitCost(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#EAE1C5] bg-[#FAF5DC]/50 text-[#302B20]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#716957] mb-1">
              Batch Expiry Date
            </label>
            <input
              type="date"
              required
              value={newExpiryDate}
              onChange={(e) => setNewExpiryDate(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-[#EAE1C5] bg-[#FAF5DC]/50 text-[#302B20]"
            />
          </div>

          <div className="rounded-xl bg-[#FAF5DC] border border-[#EAE1C5] px-3.5 py-2.5 flex justify-between text-xs font-bold text-[#302B20]">
            <span>Total Purchase Value</span>
            <span>₹{(qtyNum * costNum).toLocaleString("en-IN")}</span>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#B88A32] text-white font-semibold hover:opacity-95 cursor-pointer"
          >
            Record Purchase &amp; Add Stock
          </button>
        </form>
      </div>
    </div>
  );
}
