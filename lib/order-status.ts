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
    badgeClass: "bg-[#FAD1FC] text-[#1B1A18] border-[#EAE5D8]",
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
    badgeClass: "bg-[#56E7DD] text-[#1B1A18] border-[#EAE5D8]",
  },
  delivered: {
    label: "Delivered",
    badgeClass: "bg-[#88E2B4] text-[#1B1A18] border-[#EAE5D8]",
  },
  cancelled: {
    label: "Cancelled",
    badgeClass: "bg-red-100 text-red-800 border-red-200",
  },
};
