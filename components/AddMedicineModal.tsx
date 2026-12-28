"use client";

import React, { useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { usePortal } from "@/lib/portal-store";
import { MedicineCategory } from "@/lib/types";

const CATEGORIES: MedicineCategory[] = [
  "Pain & Fever",
  "Diabetes Care",
  "Heart & BP",
  "Skin Care",
  "Vitamins",
  "Antibiotics",
];

interface AddMedicineModalProps {
  open: boolean;
  onClose: () => void;
  /** When set, initializes stock only for this storeId; otherwise initializes all 5 stores. */
  targetStoreId?: string;
}

/** Shared modal for Owner (/admin) and Store Manager (/store) to add medicines with photo, description, and salt details. */
export function AddMedicineModal({
  open,
  onClose,
  targetStoreId,
}: AddMedicineModalProps) {
  const { stores, addMedicine } = usePortal();

  const [name, setName] = useState("");
  const [salt, setSalt] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [category, setCategory] = useState<MedicineCategory>("Pain & Fever");
  const [mrp, setMrp] = useState("120");
  const [discount, setDiscount] = useState("15");
  const [unit, setUnit] = useState("Strip of 10");
  const [expiry, setExpiry] = useState("2028-06-30");
  const [rxRequired, setRxRequired] = useState(false);
  const [initialStock, setInitialStock] = useState("50");

  if (!open) return null;

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Math.max(0, Number(initialStock) || 0);
    const stockByStore: Record<string, number> = {};
    for (const s of stores) {
      stockByStore[s.id] = targetStoreId
        ? s.id === targetStoreId
          ? qty
          : 0
        : qty;
    }

    addMedicine({
      name: name.trim(),
      salt: salt.trim(),
      description: description.trim() || undefined,
      imageUrl: imageUrl.trim() || undefined,
      category,
      mrp: Math.max(1, Number(mrp) || 100),
      discountPercent: Math.min(80, Math.max(0, Number(discount) || 0)),
      rxRequired,
      unit: unit.trim() || "Strip of 10",
      expiryDate: expiry || "2028-06-30",
      lowStockThreshold: 20,
      stockByStore,
    });

    setName("");
    setSalt("");
    setDescription("");
    setImageUrl("");
    onClose();
  };

  const targetStore = targetStoreId
    ? stores.find((s) => s.id === targetStoreId)
    : null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#FFFFFF] rounded-3xl max-w-lg w-full p-6 border border-[#E4E9E4] my-auto">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-base text-[#202B26]">
              Add Medicine to Catalogue
            </h3>
            <p className="text-xs text-[#7B8980]">
              {targetStore
                ? `Adding stock for ${targetStore.name} (${targetStore.code})`
                : `Adds to master catalogue with initial stock for all ${stores.length} stores`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-[#F4F6F2] border border-[#E4E9E4] text-[#202B26] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-sm">
          {/* Photo Upload + Preview */}
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#F4F6F2] border border-[#E4E9E4]">
            <div className="h-16 w-16 rounded-xl bg-[#FFFFFF] border border-[#E4E9E4] flex items-center justify-center overflow-hidden shrink-0">
              {imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={imageUrl}
                  alt="Medicine preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <ImagePlus className="w-6 h-6 text-[#7B8980]" />
              )}
            </div>
            <div className="flex-1 space-y-1.5">
              <label className="inline-block px-3 py-1.5 rounded-lg bg-[#286653] text-white text-xs font-semibold cursor-pointer">
                Upload Medicine Photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
              <input
                type="url"
                placeholder="Or paste image URL (optional)"
                value={imageUrl.startsWith("data:") ? "" : imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="w-full px-2.5 py-1 rounded-lg border border-[#E4E9E4] bg-[#FFFFFF] text-xs text-[#202B26]"
              />
            </div>
          </div>

          <input
            required
            placeholder="Medicine Name (e.g. Crocin Advance 500mg)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E9E4] bg-[#F4F6F2]/50 text-[#202B26]"
          />

          <input
            required
            placeholder="Salt / Composition Details (e.g. Paracetamol IP 500mg + Caffeine 30mg)"
            value={salt}
            onChange={(e) => setSalt(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E9E4] bg-[#F4F6F2]/50 text-[#202B26]"
          />

          <textarea
            rows={2}
            placeholder="Medicine Description (usage, indications, dosage notes)..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl border border-[#E4E9E4] bg-[#F4F6F2]/50 text-xs text-[#202B26]"
          />

          <div className="grid grid-cols-2 gap-2.5">
            <select
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as MedicineCategory)
              }
              className="px-3 py-2.5 rounded-xl border border-[#E4E9E4] bg-[#F4F6F2]/50 text-[#202B26]"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              placeholder="Pack Unit (e.g. Strip of 10)"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-[#E4E9E4] bg-[#F4F6F2]/50 text-[#202B26]"
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <input
              type="number"
              min={1}
              placeholder="MRP ₹"
              value={mrp}
              onChange={(e) => setMrp(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-[#E4E9E4] bg-[#F4F6F2]/50 text-[#202B26]"
            />
            <input
              type="number"
              min={0}
              max={80}
              placeholder="Disc %"
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-[#E4E9E4] bg-[#F4F6F2]/50 text-[#202B26]"
            />
            <input
              type="number"
              min={0}
              placeholder="Init Stock"
              value={initialStock}
              onChange={(e) => setInitialStock(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-[#E4E9E4] bg-[#F4F6F2]/50 text-[#202B26]"
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex-1">
              <label className="block text-xs text-[#7B8980] mb-1">
                Expiry Date
              </label>
              <input
                type="date"
                value={expiry}
                onChange={(e) => setExpiry(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E4E9E4] bg-[#F4F6F2]/50 text-[#202B26]"
              />
            </div>
            <label className="flex items-center gap-2 text-xs font-medium text-[#202B26] pt-5">
              <input
                type="checkbox"
                checked={rxRequired}
                onChange={(e) => setRxRequired(e.target.checked)}
              />
              Rx Required
            </label>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#286653] text-white font-semibold hover:opacity-95 cursor-pointer"
          >
            {targetStore
              ? `Add Medicine to ${targetStore.name}`
              : `Save to All ${stores.length} Stores`}
          </button>
        </form>
      </div>
    </div>
  );
}
