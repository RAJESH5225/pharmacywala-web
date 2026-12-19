"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Plus,
  Truck,
  UserPlus,
  Wallet,
  X,
} from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { usePortal } from "@/lib/portal-store";
import { useStoreScope } from "@/lib/use-store-scope";

export default function StoreRidersPage() {
  const {
    staff,
    codSettlements,
    addStaffMember,
    toggleStaffActive,
    updateStaffPassword,
    verifyCodSettlement,
  } = usePortal();
  const { activeStore } = useStoreScope();

  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("+91 ");
  const [password, setPassword] = useState("Rider@123");

  const [editingRiderId, setEditingRiderId] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState<Record<string, boolean>>(
    {}
  );
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  const handleSavePassword = (riderId: string, riderName: string) => {
    if (newPassword.trim().length < 6) return;
    updateStaffPassword(riderId, newPassword);
    setEditingRiderId(null);
    setNewPassword("");
    setSavedBanner(`Password updated for ${riderName}.`);
    setTimeout(() => setSavedBanner(null), 4000);
  };

  const storeRiders = useMemo(
    () =>
      staff.filter(
        (s) => s.role === "delivery" && s.storeId === activeStore?.id
      ),
    [staff, activeStore]
  );

  const storeSettlements = useMemo(
    () => codSettlements.filter((s) => s.storeId === activeStore?.id),
    [codSettlements, activeStore]
  );

  const handleAddRider = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStore) return;
    addStaffMember({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: password.trim() || "Rider@123",
      phone: phone.trim(),
      role: "delivery",
      storeId: activeStore.id,
      active: true,
      isOnline: true,
    });
    setName("");
    setEmail("");
    setPhone("+91 ");
    setShowAddModal(false);
  };

  return (
    <PortalShell
      title="Delivery Team"
      subtitle={`Delivery boys assigned to ${activeStore?.name ?? "your store"}`}
      allowedRoles={["store_manager", "owner"]}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <h2 className="text-sm font-bold text-[#302B20] flex items-center gap-2">
          <Truck className="w-4 h-4 text-[#B88A32]" />
          Store Delivery Boys ({storeRiders.length})
        </h2>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#B88A32] text-white text-xs font-semibold hover:opacity-95 cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          Add Delivery Boy
        </button>
      </div>

      {savedBanner && (
        <div className="mb-4 rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{savedBanner}</span>
        </div>
      )}

      {/* COD Cash Handovers from Delivery Boys */}
      {storeSettlements.length > 0 && (
        <section className="bg-[#FFFDF5] rounded-3xl border border-[#EAE1C5] p-5 mb-6">
          <h3 className="text-sm font-bold text-[#302B20] mb-3 flex items-center gap-2">
            <Wallet className="w-4 h-4 text-[#B88A32]" />
            COD Cash Handovers ({storeSettlements.length})
          </h3>
          <div className="space-y-2.5">
            {storeSettlements.map((st) => (
              <div
                key={st.id}
                className="rounded-2xl bg-[#FAF5DC]/70 border border-[#EAE1C5] p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div>
                  <span className="font-bold text-sm text-[#302B20]">
                    {st.riderName} — ₹{st.amount}
                  </span>
                  <p className="text-[#716957]">
                    Orders: {st.orderNumbers.join(", ")} · Submitted{" "}
                    {st.submittedAt}
                  </p>
                </div>
                {st.status === "pending_handover" ? (
                  <button
                    type="button"
                    onClick={() => verifyCodSettlement(st.id)}
                    className="px-4 py-2 rounded-xl bg-[#B88A32] text-white font-semibold hover:opacity-95 cursor-pointer"
                  >
                    Verify &amp; Settle Cash
                  </button>
                ) : (
                  <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                    Settled by {st.settledBy} ({st.settledAt})
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {storeRiders.length === 0 ? (
        <div className="bg-[#FFFDF5] rounded-3xl border border-[#EAE1C5] p-10 text-center text-sm text-[#716957]">
          No delivery boys registered for {activeStore?.name} yet. Click{" "}
          <strong>Add Delivery Boy</strong> to register one.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {storeRiders.map((rider) => {
            const isEditing = editingRiderId === rider.id;
            const visible = Boolean(showPasswords[rider.id]);
            return (
              <div
                key={rider.id}
                className="bg-[#FFFDF5] rounded-2xl border border-[#EAE1C5] p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-[#FAF5DC] border border-[#EAE1C5] flex items-center justify-center shrink-0">
                      <Truck className="w-5 h-5 text-[#B88A32]" />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-[#302B20]">
                        {rider.name}
                      </h3>
                      <p className="text-xs text-[#716957]">{rider.email}</p>
                      <p className="text-[11px] text-[#716957]">
                        {rider.phone} · {rider.isOnline ? "Online" : "Offline"}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleStaffActive(rider.id)}
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                      rider.active
                        ? "bg-[#FAF5DC] text-[#302B20] border border-[#EAE1C5]"
                        : "bg-red-50 text-red-700 border border-red-200"
                    }`}
                  >
                    {rider.active ? "Active" : "Disabled"}
                  </button>
                </div>

                <div className="bg-[#FAF5DC]/70 border border-[#EAE1C5] rounded-xl px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <KeyRound className="w-3.5 h-3.5 text-[#B88A32]" />
                    <span className="text-[#716957]">Password:</span>
                    <span className="font-mono font-semibold text-[#302B20]">
                      {visible ? rider.password : "••••••••"}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setShowPasswords((prev) => ({
                          ...prev,
                          [rider.id]: !prev[rider.id],
                        }))
                      }
                      className="text-[#716957] hover:text-[#302B20] cursor-pointer"
                    >
                      {visible ? (
                        <EyeOff className="w-3.5 h-3.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setEditingRiderId(isEditing ? null : rider.id);
                      setNewPassword("");
                    }}
                    className="text-xs font-bold text-[#B88A32] hover:underline cursor-pointer"
                  >
                    {isEditing ? "Cancel" : "Change Password"}
                  </button>
                </div>

                {isEditing && (
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="text"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="New password (min 6 chars)"
                      className="flex-1 px-3 py-2 rounded-xl border border-[#EAE1C5] bg-[#FAF5DC]/50 text-xs text-[#302B20]"
                    />
                    <button
                      type="button"
                      disabled={newPassword.trim().length < 6}
                      onClick={() => handleSavePassword(rider.id, rider.name)}
                      className="px-3.5 py-2 rounded-xl bg-[#B88A32] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
                    >
                      Save
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-[#FFFDF5] rounded-3xl max-w-md w-full p-6 border border-[#EAE1C5]">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-base text-[#302B20]">
                  Add Delivery Boy
                </h3>
                <p className="text-xs text-[#716957]">
                  Assigned to {activeStore?.name} ({activeStore?.code})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-full bg-[#FAF5DC] border border-[#EAE1C5] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddRider} className="space-y-3 text-sm">
              <input
                required
                placeholder="Delivery Boy Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE1C5] bg-[#FAF5DC]/50 text-[#302B20]"
              />
              <input
                type="email"
                required
                placeholder="Email ID (e.g. amit.delivery@pharmacywala.in)"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE1C5] bg-[#FAF5DC]/50 text-[#302B20]"
              />
              <input
                required
                placeholder="Phone (+91 XXXXX XXXXX)"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE1C5] bg-[#FAF5DC]/50 text-[#302B20]"
              />
              <input
                required
                minLength={6}
                placeholder="Login Password (min 6 chars)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE1C5] bg-[#FAF5DC]/50 text-[#302B20]"
              />
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#B88A32] text-white font-semibold hover:opacity-95 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Register Delivery Boy
              </button>
            </form>
          </div>
        </div>
      )}
    </PortalShell>
  );
}
