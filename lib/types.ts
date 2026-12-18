export type UserRole = "owner" | "store_manager" | "delivery";

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  password: string;
  phone: string; // +91 XXXXX XXXXX
  role: UserRole;
  storeId?: string;
  active: boolean;
  isOnline?: boolean; // For delivery partners
}

export interface PharmacyStore {
  id: string;
  name: string;
  code: string; // PW-BLR-01 to PW-BLR-05
  street: string;
  pincode: string; // 6-digit Jaipur pincode
  phone: string;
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
  description?: string;
  imageUrl?: string;
  category: MedicineCategory;
  mrp: number;
  discountPercent: number;
  rxRequired: boolean;
  unit: string;
  expiryDate: string; // YYYY-MM-DD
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
  enabledByStore: Record<string, boolean>;
}

export type OrderStatus =
  | "pending_rx"
  | "confirmed"
  | "preparing"
  | "packed"
  | "assigned"
  | "picked_up"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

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
  distanceKm: number;
  items: OrderItemSummary[];
  itemsSubtotal: number;
  deliveryFee: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: "paid" | "pending_cod" | "collected_cod" | "refunded";
  codCollected: boolean;
  codCollectedAt?: string;
  hasPrescription: boolean;
  prescriptionVerified: boolean;
  prescriptionNote?: string;
  rejectionReason?: string;
  status: OrderStatus;
  assignedRiderId?: string;
  createdAt: string;
  deliveredAt?: string;
}

export interface InventoryAuditLog {
  id: string;
  medicineId: string;
  medicineName: string;
  storeId: string;
  storeCode: string;
  previousQty: number;
  newQty: number;
  delta: number;
  actorName: string;
  actorRole: UserRole;
  timestamp: string;
}

export interface OrderAuditLog {
  id: string;
  orderId: string;
  orderNumber: string;
  fromStatus: OrderStatus;
  toStatus: OrderStatus;
  actorName: string;
  actorRole: UserRole;
  note?: string;
  timestamp: string;
}

export interface FinancialTransaction {
  id: string;
  orderId: string;
  orderNumber: string;
  storeId: string;
  method: PaymentMethod;
  amount: number;
  status: "settled" | "collected_cod" | "pending";
  reference: string;
  timestamp: string;
}

export interface CustomerNotification {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  message: string;
  timestamp: string;
}

export interface PurchaseRecord {
  id: string;
  supplierName: string;
  invoiceNumber: string;
  storeId: string;
  storeCode: string;
  medicineId: string;
  medicineName: string;
  quantity: number;
  unitCost: number;
  totalCost: number;
  newExpiryDate: string;
  recordedBy: string;
  timestamp: string;
}

export interface CodSettlement {
  id: string;
  riderId: string;
  riderName: string;
  storeId: string;
  orderIds: string[];
  orderNumbers: string[];
  amount: number;
  status: "pending_handover" | "settled";
  submittedAt: string;
  settledAt?: string;
  settledBy?: string;
}

export interface PortalSession {
  email: string;
  name: string;
  role: UserRole;
  storeId?: string;
  staffId: string;
}
