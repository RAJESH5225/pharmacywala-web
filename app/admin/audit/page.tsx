"use client";

import React from "react";
import { PortalShell } from "@/components/PortalShell";
import { usePortal } from "@/lib/portal-store";

export default function AdminAuditPage() {
  const { inventoryLogs, orderLogs, transactions, notifications } =
    usePortal();

  return (
    <PortalShell
      title="Audit Logs & Financial Transactions"
      subtitle="Traceable inventory adjustments, order status transitions & payments"
      allowedRoles={["owner"]}
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
        <div className="rounded-3xl bg-[#FFFDF5] border border-[#EAE1C5] p-5 space-y-2.5">
          <h2 className="font-bold text-[#302B20] text-sm">
            Inventory Adjustment Audit ({inventoryLogs.length})
          </h2>
          {inventoryLogs.length === 0 ? (
            <p className="text-[#716957]">
              Adjust any stock level to record an audit entry.
            </p>
          ) : (
            inventoryLogs.map((log) => (
              <div
                key={log.id}
                className="bg-[#FAF5DC] border border-[#EAE1C5] rounded-xl p-3 flex justify-between"
              >
                <div>
                  <span className="font-semibold text-[#302B20]">
                    {log.medicineName}
                  </span>{" "}
                  ({log.storeCode})
                  <span className="block text-[#716957]">
                    {log.previousQty} → {log.newQty} (
                    {log.delta > 0 ? `+${log.delta}` : log.delta}) by{" "}
                    {log.actorName}
                  </span>
                </div>
                <span className="text-[#716957]">{log.timestamp}</span>
              </div>
            ))
          )}
        </div>

        <div className="rounded-3xl bg-[#FFFDF5] border border-[#EAE1C5] p-5 space-y-2.5">
          <h2 className="font-bold text-[#302B20] text-sm">
            Financial Transactions ({transactions.length})
          </h2>
          {transactions.map((txn) => (
            <div
              key={txn.id}
              className="bg-[#FAF5DC] border border-[#EAE1C5] rounded-xl p-3 flex justify-between"
            >
              <div>
                <span className="font-semibold text-[#302B20]">
                  {txn.orderNumber}
                </span>{" "}
                · {txn.method.toUpperCase()} ({txn.reference})
                <span className="block text-[#B88A32] font-semibold">
                  ₹{txn.amount} — {txn.status.replace("_", " ")}
                </span>
              </div>
              <span className="text-[#716957]">{txn.timestamp}</span>
            </div>
          ))}
        </div>

        <div className="rounded-3xl bg-[#FFFDF5] border border-[#EAE1C5] p-5 space-y-2.5">
          <h2 className="font-bold text-[#302B20] text-sm">
            Order Status Audit ({orderLogs.length})
          </h2>
          {orderLogs.length === 0 ? (
            <p className="text-[#716957]">
              Update an order status to record an audit trail.
            </p>
          ) : (
            orderLogs.map((log) => (
              <div
                key={log.id}
                className="bg-[#FAF5DC] border border-[#EAE1C5] rounded-xl p-3 flex justify-between"
              >
                <div>
                  <span className="font-semibold text-[#302B20]">
                    {log.orderNumber}
                  </span>
                  : {log.fromStatus} → {log.toStatus}
                  <span className="block text-[#716957]">
                    By {log.actorName} {log.note ? `· ${log.note}` : ""}
                  </span>
                </div>
                <span className="text-[#716957]">{log.timestamp}</span>
              </div>
            ))
          )}
        </div>

        <div className="rounded-3xl bg-[#FFFDF5] border border-[#EAE1C5] p-5 space-y-2.5">
          <h2 className="font-bold text-[#302B20] text-sm">
            Customer Notifications ({notifications.length})
          </h2>
          {notifications.length === 0 ? (
            <p className="text-[#716957]">
              Status updates automatically trigger customer notifications.
            </p>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className="bg-[#FAF5DC] border border-[#EAE1C5] rounded-xl p-3 flex justify-between"
              >
                <div>
                  <span className="font-semibold text-[#302B20]">
                    {n.orderNumber} · {n.customerName}
                  </span>
                  <span className="block text-[#716957]">{n.message}</span>
                </div>
                <span className="text-[#716957]">{n.timestamp}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </PortalShell>
  );
}
