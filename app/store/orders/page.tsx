"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  ClipboardCheck,
  FileText,
  PackageCheck,
  UserCheck,
  XCircle,
} from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { ORDER_STATUS_META } from "@/lib/order-status";
import { usePortal } from "@/lib/portal-store";
import { useStoreScope } from "@/lib/use-store-scope";

export default function StoreOrdersPage() {
  const {
    staff,
    approvePrescription,
    rejectPrescription,
    updateOrderStatus,
    assignRider,
  } = usePortal();
  const { activeStore, storeOrders } = useStoreScope();

  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "rx">(
    "all"
  );
  const [rejectingOrderId, setRejectingOrderId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const riders = useMemo(
    () => staff.filter((s) => s.role === "delivery" && s.active),
    [staff]
  );

  const filteredOrders = useMemo(() => {
    if (statusFilter === "rx") {
      return storeOrders.filter((o) => o.status === "pending_rx");
    }
    if (statusFilter === "active") {
      return storeOrders.filter(
        (o) => o.status !== "delivered" && o.status !== "cancelled"
      );
    }
    return storeOrders;
  }, [storeOrders, statusFilter]);

  const handleConfirmReject = (orderId: string) => {
    rejectPrescription(orderId, rejectionReason);
    setRejectingOrderId(null);
    setRejectionReason("");
  };

  return (
    <PortalShell
      title="Orders & Prescriptions"
      subtitle={`${activeStore?.name ?? "Store"} (${activeStore?.code ?? ""})`}
      allowedRoles={["store_manager", "owner"]}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <h2 className="text-sm font-bold text-[#302B20] flex items-center gap-2">
          <ClipboardCheck className="w-4 h-4 text-[#B88A32]" />
          Order Queue ({filteredOrders.length})
        </h2>

        <div className="flex items-center gap-1.5 bg-[#FFFDF5] border border-[#EAE1C5] p-1 rounded-2xl w-full sm:w-auto overflow-x-auto">
          {[
            { id: "all", label: "All Orders" },
            { id: "rx", label: "Pending Rx" },
            { id: "active", label: "Active" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() =>
                setStatusFilter(tab.id as "all" | "active" | "rx")
              }
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                statusFilter === tab.id
                  ? "bg-[#B88A32] text-white"
                  : "text-[#716957]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {filteredOrders.length === 0 ? (
          <div className="bg-[#FFFDF5] rounded-3xl border border-[#EAE1C5] p-10 text-center text-sm text-[#716957]">
            No orders matching this filter for {activeStore?.name}.
          </div>
        ) : (
          filteredOrders.map((order) => {
            const badge = ORDER_STATUS_META[order.status];
            return (
              <div
                key={order.id}
                className="bg-[#FFFDF5] rounded-3xl border border-[#EAE1C5] p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-sm text-[#302B20]">
                      {order.orderNumber}
                    </span>
                    <span className="text-xs text-[#716957] ml-2">
                      {order.createdAt}
                    </span>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${badge.badgeClass}`}
                  >
                    {badge.label}
                  </span>
                </div>

                <div className="text-xs text-[#716957] flex flex-wrap gap-x-4 gap-y-1">
                  <span>
                    <strong className="text-[#302B20]">
                      {order.customerName}
                    </strong>{" "}
                    ({order.customerPhone})
                  </span>
                  <span>
                    {order.street}, PIN {order.pincode} · {order.locationType} (
                    {order.distanceKm} km)
                  </span>
                </div>

                <div className="bg-[#FAF5DC]/60 border border-[#EAE1C5] rounded-2xl p-3.5 text-xs space-y-1">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span className="text-[#302B20]">{item.name}</span>
                      <span className="font-semibold text-[#302B20]">₹{item.price}</span>
                    </div>
                  ))}
                  <div className="flex justify-between text-[#716957] pt-1">
                    <span>
                      Delivery Fee{" "}
                      {order.distanceKm > 10
                        ? "(+₹8/km beyond 10 km)"
                        : "(≤10 km)"}
                    </span>
                    <span>
                      {order.deliveryFee === 0
                        ? "FREE"
                        : `₹${order.deliveryFee}`}
                    </span>
                  </div>
                  <div className="pt-1.5 mt-1.5 border-t border-[#EAE1C5] flex justify-between font-bold text-[#302B20]">
                    <span>
                      Total (
                      {order.paymentMethod === "razorpay"
                        ? `Razorpay · ${order.paymentStatus}`
                        : `COD · ${order.paymentStatus.replace("_", " ")}`}
                      )
                    </span>
                    <span>₹{order.totalAmount}</span>
                  </div>
                </div>

                {order.hasPrescription && (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-[#FAF5DC] border border-[#EAE1C5] rounded-xl px-3.5 py-2">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#302B20]">
                      <FileText className="w-3.5 h-3.5 text-[#B88A32]" />
                      {order.prescriptionNote ?? "Uploaded Prescription"}
                    </span>
                    <span
                      className={`font-semibold ${
                        order.rejectionReason
                          ? "text-red-700"
                          : order.prescriptionVerified
                            ? "text-emerald-700"
                            : "text-[#B88A32]"
                      }`}
                    >
                      {order.rejectionReason
                        ? `Rejected: ${order.rejectionReason}`
                        : order.prescriptionVerified
                          ? "Rx Approved"
                          : "Awaiting Pharmacist Review"}
                    </span>
                  </div>
                )}

                {rejectingOrderId === order.id && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    <input
                      type="text"
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      placeholder="Enter rejection reason (e.g. Blurry Rx / Expired)..."
                      className="flex-1 min-w-[200px] px-3 py-1.5 rounded-xl border border-red-200 bg-red-50 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleConfirmReject(order.id)}
                      className="px-3 py-1.5 rounded-xl bg-red-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      Confirm Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => setRejectingOrderId(null)}
                      className="px-2.5 py-1.5 rounded-xl bg-gray-100 text-xs cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {order.status === "pending_rx" && (
                      <>
                        <button
                          type="button"
                          onClick={() => approvePrescription(order.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#B88A32] hover:opacity-95 text-white text-xs font-semibold cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Approve Rx
                        </button>
                        <button
                          type="button"
                          onClick={() => setRejectingOrderId(order.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-red-50 text-red-700 border border-red-200 text-xs font-semibold cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Reject Rx
                        </button>
                      </>
                    )}

                    {order.status === "confirmed" && (
                      <button
                        type="button"
                        onClick={() =>
                          updateOrderStatus(order.id, "preparing")
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#B88A32] text-white text-xs font-semibold cursor-pointer"
                      >
                        Start Preparing
                      </button>
                    )}

                    {order.status === "preparing" && (
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(order.id, "packed")}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FAF5DC] border border-[#B88A32]/50 text-[#302B20] text-xs font-semibold cursor-pointer"
                      >
                        <PackageCheck className="w-3.5 h-3.5" />
                        Mark Packed
                      </button>
                    )}
                  </div>

                  {order.status !== "cancelled" &&
                    order.status !== "delivered" && (
                      <div className="flex items-center gap-1.5 w-full sm:w-auto">
                        <UserCheck className="w-3.5 h-3.5 text-[#716957] shrink-0" />
                        <select
                          value={order.assignedRiderId ?? ""}
                          onChange={(e) =>
                            assignRider(order.id, e.target.value)
                          }
                          className="w-full sm:w-auto text-xs px-2.5 py-1.5 rounded-xl border border-[#EAE1C5] bg-[#FAF5DC] text-[#302B20] cursor-pointer"
                        >
                          <option value="">Assign Rider...</option>
                          {riders.map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.name} {r.isOnline ? "(Online)" : "(Offline)"}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </PortalShell>
  );
}
