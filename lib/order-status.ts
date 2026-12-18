import { OrderStatus } from "./types";

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string }
> = {
  pending_rx: {
    label: "Pending Prescription Review",
    badgeClass: "bg-amber-100 text-amber-900 border-amber-300",
  },
  confirmed: {
    label: "Confirmed",
    badgeClass: "bg-sky-100 text-sky-900 border-sky-200",
  },
  preparing: {
    label: "Preparing",
    badgeClass: "bg-blue-100 text-blue-900 border-blue-200",
  },
  packed: {
    label: "Packed & Ready",
    badgeClass: "bg-[#DAD1FF] text-[#181920] border-[#BFB2FC]",
  },
  assigned: {
    label: "Assigned to Delivery Partner",
    badgeClass: "bg-purple-100 text-purple-900 border-purple-200",
  },
  picked_up: {
    label: "Picked Up",
    badgeClass: "bg-indigo-100 text-indigo-900 border-indigo-200",
  },
  out_for_delivery: {
    label: "Out for Delivery",
    badgeClass: "bg-teal-100 text-[#0B7A75] border-teal-200",
  },
  delivered: {
    label: "Delivered",
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
  cancelled: {
    label: "Cancelled",
    badgeClass: "bg-red-100 text-red-800 border-red-200",
  },
};
