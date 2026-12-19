"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Plus,
  Store,
  Truck,
  UserPlus,
  X,
} from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { usePortal } from "@/lib/portal-store";

export default function AdminStaffPage() {
  const {
    staff,
    stores,
    updateStaffPassword,
    addStaffMember,
    toggleStaffActive,
  } = usePortal();

  const [roleFilter, setRoleFilter] = useState<"all" | "store_manager" | "delivery">("all");
  const [editingStaffId, setEditingStaffId] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState<Record<string, boolean>>({});
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  // Add Staff modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("+91 ");
  const [role, setRole] = useState<"store_manager" | "delivery">("store_manager");
  const [storeId, setStoreId] = useState(stores[0]?.id ?? "store-1");
  const [initPassword, setInitPassword] = useState("Store@123");

  const ownerAccount = useMemo(
    () => staff.find((s) => s.role === "owner"),
    [staff]
  );

  const managedStaff = useMemo(() => {
    return staff.filter((s) => {
      if (s.role === "owner") return false;
      if (roleFilter === "all") return true;
      return s.role === roleFilter;
    });
  }, [staff, roleFilter]);

  const handleSavePassword = (staffId: string, staffName: string) => {
    if (newPassword.trim().length < 6) return;
    updateStaffPassword(staffId, newPassword);
    setEditingStaffId(null);
    setNewPassword("");
    setSavedBanner(`Password updated for ${staffName}. They can now sign in with it.`);
    setTimeout(() => setSavedBanner(null), 4000);
  };

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    addStaffMember({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: initPassword.trim() || "Staff@123",
      phone: phone.trim(),
      role,
      storeId,
      active: true,
      isOnline: role === "delivery" ? true : undefined,
    });
    setName("");
    setEmail("");
    setPhone("+91 ");
    setShowAddModal(false);
  };

  return (
    <PortalShell
      title="Staff & Password Management"
      subtitle="Upper-level Admin control over Store Manager & Delivery credentials"
      allowedRoles={["owner"]}
    >
      {/* Hardcoded Admin Credential Card */}
      <div className="bg-[#FFFDF5] rounded-3xl border border-[#EAE1C5] p-5 mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-[#FAF5DC] border border-[#EAE1C5] flex items-center justify-center">
            <Lock className="w-5 h-5 text-[#B88A32]" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#B88A32]">
              Super Admin Account (Hardcoded)
            </p>
            <h2 className="text-sm font-bold text-[#302B20]">
              {ownerAccount?.name} · {ownerAccount?.email}
            </h2>
            <p className="text-xs text-[#716957]">
              Only the Admin can create staff accounts and change Store Manager
              or Delivery Partner passwords.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#B88A32] text-white text-xs font-semibold hover:opacity-95 cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          Add Staff Account
        </button>
      </div>

      {savedBanner && (
        <div className="mb-4 rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{savedBanner}</span>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 bg-[#FFFDF5] border border-[#EAE1C5] p-1 rounded-2xl w-full sm:w-fit overflow-x-auto mb-4">
        {[
          { id: "all", label: "All Staff" },
          { id: "store_manager", label: "Store Managers (5)" },
          { id: "delivery", label: "Delivery Partners" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() =>
              setRoleFilter(tab.id as "all" | "store_manager" | "delivery")
            }
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition ${
              roleFilter === tab.id
                ? "bg-[#B88A32] text-white"
                : "text-[#716957] hover:text-[#302B20]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Staff List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {managedStaff.map((member) => {
          const store = stores.find((s) => s.id === member.storeId);
          const isEditing = editingStaffId === member.id;
          const visible = Boolean(showPasswords[member.id]);

          return (
            <div
              key={member.id}
              className="bg-[#FFFDF5] rounded-2xl border border-[#EAE1C5] p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="h-10 w-10 rounded-xl bg-[#FAF5DC] border border-[#EAE1C5] flex items-center justify-center shrink-0">
                    {member.role === "store_manager" ? (
                      <Store className="w-5 h-5 text-[#B88A32]" />
                    ) : (
                      <Truck className="w-5 h-5 text-[#B88A32]" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-[#302B20]">
                      {member.name}
                    </h3>
                    <p className="text-xs text-[#716957]">{member.email}</p>
                    <p className="text-[11px] text-[#716957]">
                      {member.phone} ·{" "}
                      {store ? `${store.name} (${store.code})` : "Unassigned"}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggleStaffActive(member.id)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                    member.active
                      ? "bg-[#FAF5DC] text-[#302B20] border border-[#EAE1C5]"
                      : "bg-red-50 text-red-700 border border-red-200"
                  }`}
                >
                  {member.active ? "Active" : "Disabled"}
                </button>
              </div>

              <div className="bg-[#FAF5DC]/70 border border-[#EAE1C5] rounded-xl px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <KeyRound className="w-3.5 h-3.5 text-[#B88A32]" />
                  <span className="text-[#716957]">Password:</span>
                  <span className="font-mono font-semibold text-[#302B20]">
                    {visible ? member.password : "••••••••"}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setShowPasswords((prev) => ({
                        ...prev,
                        [member.id]: !prev[member.id],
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
                    setEditingStaffId(isEditing ? null : member.id);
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
                    onClick={() => handleSavePassword(member.id, member.name)}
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

      {/* Add Staff Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-[#FFFDF5] rounded-3xl max-w-md w-full p-6 border border-[#EAE1C5]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-base text-[#302B20]">
                Create Staff Account
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-full bg-[#FAF5DC] border border-[#EAE1C5] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddStaff} className="space-y-3 text-sm">
              <input
                required
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE1C5] bg-[#FAF5DC]/50 text-[#302B20]"
              />
              <input
                type="email"
                required
                placeholder="Email ID (e.g. ravi@pharmacywala.in)"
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
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={role}
                  onChange={(e) =>
                    setRole(e.target.value as "store_manager" | "delivery")
                  }
                  className="px-3 py-2.5 rounded-xl border border-[#EAE1C5] bg-[#FAF5DC]/50 text-[#302B20]"
                >
                  <option value="store_manager">Store Manager</option>
                  <option value="delivery">Delivery Partner</option>
                </select>
                <select
                  value={storeId}
                  onChange={(e) => setStoreId(e.target.value)}
                  className="px-3 py-2.5 rounded-xl border border-[#EAE1C5] bg-[#FAF5DC]/50 text-[#302B20]"
                >
                  {stores.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name.replace("PharmacyWala ", "")}
                    </option>
                  ))}
                </select>
              </div>
              <input
                required
                minLength={6}
                placeholder="Initial Password (min 6 chars)"
                value={initPassword}
                onChange={(e) => setInitPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE1C5] bg-[#FAF5DC]/50 text-[#302B20]"
              />
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#B88A32] text-white font-semibold hover:opacity-95 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Create Account
              </button>
            </form>
          </div>
        </div>
      )}
    </PortalShell>
  );
}
