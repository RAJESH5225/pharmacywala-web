export type UserRole = "owner" | "store_manager" | "delivery";

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  phone: string; // +91 XXXXX XXXXX
  role: UserRole;
  storeId?: string; // Assigned store for store_manager or delivery
  active: boolean;
}

export interface PharmacyStore {
  id: string;
  name: string;
  code: string;
  street: string;
  pincode: string; // 6-digit Indian pincode
  phone: string; // +91 XXXXX XXXXX
  managerName: string;
  managerEmail: string;
  todayRevenue: number;
  isOpen: boolean;
}

export type MedicineCategory =
  | "Pain & Fever"
  | "Diabetes Care"
  | "Heart & BP"
  | "Skin Care"
  | "Vitamins"
  | "Antibiotics";

export interface MedicineItem {
  id: string;
  name: string;
  salt: string;
  category: MedicineCategory;
  mrp: number;
  discountPercent: number;
  rxRequired: boolean;
  unit: string;
  /** Stock quantity keyed by storeId */
  stockByStore: Record<string, number>;
  lowStockThreshold: number;
}

export interface LabTestItem {
  id: string;
  name: string;
  category: string;
  sampleType: "Blood" | "Urine" | "Swab";
  reportHours: number;
  mrp: number;
  discountPercent: number;
  homeCollectionAvailable: boolean;
  /** Whether each store's phlebotomy team supports this test */
  enabledByStore: Record<string, boolean>;
}

export type OrderStatus =
  | "pending_rx"
  | "accepted"
  | "packed"
  | "picked_up"
  | "out_for_delivery"
  | "delivered";

export type PaymentMethod = "razorpay" | "cod";

export interface OrderItemSummary {
  name: string;
  qty: number;
  price: number;
}

export interface PharmacyOrder {
  id: string;
  orderNumber: string;
  storeId: string;
  customerName: string;
  customerPhone: string;
  street: string;
  pincode: string;
  locationType: "Apartment" | "House" | "Office" | "Hotel" | "Other";
  items: OrderItemSummary[];
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: "paid" | "pending_cod";
  hasPrescription: boolean;
  prescriptionVerified: boolean;
  status: OrderStatus;
  assignedRiderId?: string;
  createdAt: string;
}

export interface PortalSession {
  email: string;
  name: string;
  role: UserRole;
  storeId?: string;
  staffId: string;
}
