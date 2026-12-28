"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import {
  INITIAL_LAB_TESTS,
  INITIAL_MEDICINES,
  INITIAL_ORDERS,
  INITIAL_PURCHASES,
  INITIAL_STAFF,
  INITIAL_STORES,
  INITIAL_TRANSACTIONS,
  ADMIN_CREDENTIALS,
} from "./mock-data";
import {
  CodSettlement,
  CustomerNotification,
  FinancialTransaction,
  InventoryAuditLog,
  LabTestItem,
  MedicineItem,
  OrderAuditLog,
  OrderStatus,
  PharmacyOrder,
  PharmacyStore,
  PortalSession,
  PurchaseRecord,
  StaffMember,
} from "./types";

interface PortalState {
  session: PortalSession | null;
  stores: PharmacyStore[];
  staff: StaffMember[];
  medicines: MedicineItem[];
  labTests: LabTestItem[];
  orders: PharmacyOrder[];
  inventoryLogs: InventoryAuditLog[];
  orderLogs: OrderAuditLog[];
  transactions: FinancialTransaction[];
  notifications: CustomerNotification[];
  purchases: PurchaseRecord[];
  codSettlements: CodSettlement[];
}

interface PortalContextValue extends PortalState {
  hydrated: boolean;
  setSession: (session: PortalSession | null) => void;
  authenticateWithPassword: (
    email: string,
    password: string
  ) => { ok: boolean; session?: PortalSession; error?: string };
  updateStaffPassword: (staffId: string, newPassword: string) => void;
  addStaffMember: (member: Omit<StaffMember, "id">) => void;
  toggleStaffActive: (staffId: string) => void;
  addStore: (
    store: Omit<PharmacyStore, "id" | "todayRevenue" | "isOpen">
  ) => string;
  logout: () => void;
  updateMedicineStock: (medId: string, storeId: string, newQty: number) => void;
  addMedicine: (medicine: Omit<MedicineItem, "id">) => void;
  toggleLabTestStore: (labId: string, storeId: string) => void;
  addLabTest: (labTest: Omit<LabTestItem, "id">) => void;
  toggleStoreOpen: (storeId: string) => void;
  toggleRiderOnline: (riderId: string) => void;
  approvePrescription: (orderId: string) => void;
  rejectPrescription: (orderId: string, reason: string) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus, note?: string) => void;
  assignRider: (orderId: string, riderId: string) => void;
  confirmCodCollection: (orderId: string) => void;
  recordPurchase: (input: {
    supplierName: string;
    invoiceNumber: string;
    storeId: string;
    medicineId: string;
    quantity: number;
    unitCost: number;
    newExpiryDate: string;
  }) => void;
  submitCodSettlement: (riderId: string, storeId: string) => void;
  verifyCodSettlement: (settlementId: string) => void;
  resetDemoData: () => void;
}

const STORAGE_KEY = "pharmacywala_portal_v6";

const DEFAULT_STATE: PortalState = {
  session: null,
  stores: INITIAL_STORES,
  staff: INITIAL_STAFF,
  medicines: INITIAL_MEDICINES,
  labTests: INITIAL_LAB_TESTS,
  orders: INITIAL_ORDERS,
  inventoryLogs: [],
  orderLogs: [],
  transactions: INITIAL_TRANSACTIONS,
  notifications: [],
  purchases: INITIAL_PURCHASES,
  codSettlements: [],
};

let clientState: PortalState | null = null;
const listeners = new Set<() => void>();

function formatNow(): string {
  return new Date().toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function readClientState(): PortalState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  if (clientState) return clientState;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PortalState>;
      clientState = {
        session: parsed.session ?? null,
        stores: parsed.stores ?? INITIAL_STORES,
        staff: parsed.staff ?? INITIAL_STAFF,
        medicines: parsed.medicines ?? INITIAL_MEDICINES,
        labTests: parsed.labTests ?? INITIAL_LAB_TESTS,
        orders: parsed.orders ?? INITIAL_ORDERS,
        inventoryLogs: parsed.inventoryLogs ?? [],
        orderLogs: parsed.orderLogs ?? [],
        transactions: parsed.transactions ?? INITIAL_TRANSACTIONS,
        notifications: parsed.notifications ?? [],
        purchases: parsed.purchases ?? INITIAL_PURCHASES,
        codSettlements: parsed.codSettlements ?? [],
      };
      return clientState;
    }
  } catch {
    // Ignore malformed localStorage
  }
  clientState = DEFAULT_STATE;
  return clientState;
}

function updateClientState(updater: (prev: PortalState) => PortalState) {
  const next = updater(readClientState());
  clientState = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const emptySubscribe = () => () => {};

const PortalContext = createContext<PortalContextValue | null>(null);

const STATUS_NOTIFICATION_TEXT: Record<OrderStatus, string> = {
  pending_rx: "Your prescription is under pharmacist review.",
  confirmed: "Your order has been confirmed by the pharmacy.",
  preparing: "Your medicines are being prepared.",
  packed: "Your order is packed & ready for pickup.",
  assigned: "A delivery partner has been assigned to your order.",
  picked_up: "Your order has been picked up from the pharmacy.",
  out_for_delivery: "Your order is out for delivery!",
  delivered: "Your order has been delivered. Thank you for choosing PHARMACYWALA'S!",
  cancelled: "Your order was cancelled.",
};

/** Shared client-side portal state persisted to localStorage for cross-portal demo sync. */
export function PortalProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(
    subscribe,
    readClientState,
    () => DEFAULT_STATE
  );
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const setSession = useCallback((session: PortalSession | null) => {
    updateClientState((prev) => ({ ...prev, session }));
  }, []);

  const authenticateWithPassword = useCallback(
    (
      email: string,
      password: string
    ): { ok: boolean; session?: PortalSession; error?: string } => {
      const normalized = email.trim().toLowerCase();
      const current = readClientState();

      // 1. Check hardcoded Owner / Super Admin credentials
      if (normalized === ADMIN_CREDENTIALS.email.toLowerCase()) {
        if (password !== ADMIN_CREDENTIALS.password) {
          return { ok: false, error: "Invalid Admin password." };
        }
        const owner = current.staff.find((s) => s.role === "owner");
        const session: PortalSession = {
          email: ADMIN_CREDENTIALS.email,
          name: owner?.name ?? "Owner",
          role: "owner",
          staffId: owner?.id ?? "staff-owner",
        };
        updateClientState((prev) => ({ ...prev, session }));
        return { ok: true, session };
      }

      // 2. Check Store Manager or Delivery Partner credentials (passwords managed by Admin)
      const member = current.staff.find(
        (s) => s.email.toLowerCase() === normalized
      );
      if (!member) {
        return {
          ok: false,
          error: "No staff account found with this email ID.",
        };
      }
      if (!member.active) {
        return {
          ok: false,
          error: "This staff account is deactivated. Contact Admin.",
        };
      }
      if (member.password !== password) {
        return { ok: false, error: "Incorrect password." };
      }

      const session: PortalSession = {
        email: member.email,
        name: member.name,
        role: member.role,
        storeId: member.storeId,
        staffId: member.id,
      };
      updateClientState((prev) => ({ ...prev, session }));
      return { ok: true, session };
    },
    []
  );

  const updateStaffPassword = useCallback(
    (staffId: string, newPassword: string) => {
      const clean = newPassword.trim();
      if (clean.length < 6) return;
      updateClientState((prev) => ({
        ...prev,
        staff: prev.staff.map((s) =>
          s.id === staffId && s.role !== "owner"
            ? { ...s, password: clean }
            : s
        ),
      }));
    },
    []
  );

  const addStaffMember = useCallback((member: Omit<StaffMember, "id">) => {
    const newStaff: StaffMember = {
      ...member,
      id: `staff-${Date.now()}`,
    };
    updateClientState((prev) => ({
      ...prev,
      staff: [...prev.staff, newStaff],
    }));
  }, []);

  const toggleStaffActive = useCallback((staffId: string) => {
    updateClientState((prev) => ({
      ...prev,
      staff: prev.staff.map((s) =>
        s.id === staffId && s.role !== "owner" ? { ...s, active: !s.active } : s
      ),
    }));
  }, []);

  const addStore = useCallback(
    (store: Omit<PharmacyStore, "id" | "todayRevenue" | "isOpen">): string => {
      const id = `store-${Date.now()}`;
      const newStore: PharmacyStore = {
        ...store,
        id,
        todayRevenue: 0,
        isOpen: true,
      };
      updateClientState((prev) => ({
        ...prev,
        stores: [...prev.stores, newStore],
        medicines: prev.medicines.map((m) => ({
          ...m,
          stockByStore: { ...m.stockByStore, [id]: 0 },
        })),
        labTests: prev.labTests.map((t) => ({
          ...t,
          enabledByStore: { ...t.enabledByStore, [id]: true },
        })),
      }));
      return id;
    },
    []
  );

  const logout = useCallback(() => {
    updateClientState((prev) => ({ ...prev, session: null }));
  }, []);

  const updateMedicineStock = useCallback(
    (medId: string, storeId: string, newQty: number) => {
      const clamped = Math.max(0, Math.round(newQty));
      updateClientState((prev) => {
        const med = prev.medicines.find((m) => m.id === medId);
        const store = prev.stores.find((s) => s.id === storeId);
        if (!med || !store) return prev;
        const previousQty = med.stockByStore[storeId] ?? 0;
        if (previousQty === clamped) return prev;

        const log: InventoryAuditLog = {
          id: `inv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          medicineId: med.id,
          medicineName: med.name,
          storeId,
          storeCode: store.code,
          previousQty,
          newQty: clamped,
          delta: clamped - previousQty,
          actorName: prev.session?.name ?? "System Staff",
          actorRole: prev.session?.role ?? "owner",
          timestamp: formatNow(),
        };

        return {
          ...prev,
          medicines: prev.medicines.map((m) =>
            m.id === medId
              ? { ...m, stockByStore: { ...m.stockByStore, [storeId]: clamped } }
              : m
          ),
          inventoryLogs: [log, ...prev.inventoryLogs].slice(0, 50),
        };
      });
    },
    []
  );

  const addMedicine = useCallback((medicine: Omit<MedicineItem, "id">) => {
    const newMed: MedicineItem = {
      ...medicine,
      id: `med-${Date.now()}`,
    };
    updateClientState((prev) => ({
      ...prev,
      medicines: [newMed, ...prev.medicines],
    }));
  }, []);

  const toggleLabTestStore = useCallback((labId: string, storeId: string) => {
    updateClientState((prev) => ({
      ...prev,
      labTests: prev.labTests.map((t) =>
        t.id === labId
          ? {
              ...t,
              enabledByStore: {
                ...t.enabledByStore,
                [storeId]: !t.enabledByStore[storeId],
              },
            }
          : t
      ),
    }));
  }, []);

  const addLabTest = useCallback((labTest: Omit<LabTestItem, "id">) => {
    const newLab: LabTestItem = {
      ...labTest,
      id: `lab-${Date.now()}`,
    };
    updateClientState((prev) => ({
      ...prev,
      labTests: [newLab, ...prev.labTests],
    }));
  }, []);

  const toggleStoreOpen = useCallback((storeId: string) => {
    updateClientState((prev) => ({
      ...prev,
      stores: prev.stores.map((s) =>
        s.id === storeId ? { ...s, isOpen: !s.isOpen } : s
      ),
    }));
  }, []);

  const toggleRiderOnline = useCallback((riderId: string) => {
    updateClientState((prev) => ({
      ...prev,
      staff: prev.staff.map((m) =>
        m.id === riderId ? { ...m, isOnline: !m.isOnline } : m
      ),
    }));
  }, []);

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus, note?: string) => {
      updateClientState((prev) => {
        const order = prev.orders.find((o) => o.id === orderId);
        if (!order || order.status === status) return prev;

        const now = formatNow();
        const audit: OrderAuditLog = {
          id: `ordlog-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          orderId: order.id,
          orderNumber: order.orderNumber,
          fromStatus: order.status,
          toStatus: status,
          actorName: prev.session?.name ?? "System Staff",
          actorRole: prev.session?.role ?? "store_manager",
          note,
          timestamp: now,
        };

        const notif: CustomerNotification = {
          id: `notif-${Date.now()}`,
          orderNumber: order.orderNumber,
          customerName: order.customerName,
          customerPhone: order.customerPhone,
          message: note
            ? `${STATUS_NOTIFICATION_TEXT[status]} (${note})`
            : STATUS_NOTIFICATION_TEXT[status],
          timestamp: now,
        };

        return {
          ...prev,
          orders: prev.orders.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  status,
                  deliveredAt: status === "delivered" ? now : o.deliveredAt,
                }
              : o
          ),
          orderLogs: [audit, ...prev.orderLogs].slice(0, 50),
          notifications: [notif, ...prev.notifications].slice(0, 30),
        };
      });
    },
    []
  );

  const approvePrescription = useCallback((orderId: string) => {
    updateClientState((prev) => {
      const order = prev.orders.find((o) => o.id === orderId);
      if (!order) return prev;
      const now = formatNow();

      const audit: OrderAuditLog = {
        id: `ordlog-${Date.now()}`,
        orderId: order.id,
        orderNumber: order.orderNumber,
        fromStatus: order.status,
        toStatus: "confirmed",
        actorName: prev.session?.name ?? "Pharmacist",
        actorRole: prev.session?.role ?? "store_manager",
        note: "Prescription approved",
        timestamp: now,
      };

      const notif: CustomerNotification = {
        id: `notif-${Date.now()}`,
        orderNumber: order.orderNumber,
        customerName: order.customerName,
        customerPhone: order.customerPhone,
        message: "Your prescription was approved and order is confirmed.",
        timestamp: now,
      };

      return {
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? { ...o, prescriptionVerified: true, status: "confirmed" }
            : o
        ),
        orderLogs: [audit, ...prev.orderLogs].slice(0, 50),
        notifications: [notif, ...prev.notifications].slice(0, 30),
      };
    });
  }, []);

  const rejectPrescription = useCallback((orderId: string, reason: string) => {
    updateClientState((prev) => {
      const order = prev.orders.find((o) => o.id === orderId);
      if (!order) return prev;
      const now = formatNow();
      const cleanReason = reason.trim() || "Unclear or invalid prescription";

      const audit: OrderAuditLog = {
        id: `ordlog-${Date.now()}`,
        orderId: order.id,
        orderNumber: order.orderNumber,
        fromStatus: order.status,
        toStatus: "cancelled",
        actorName: prev.session?.name ?? "Pharmacist",
        actorRole: prev.session?.role ?? "store_manager",
        note: `Rx Rejected: ${cleanReason}`,
        timestamp: now,
      };

      const notif: CustomerNotification = {
        id: `notif-${Date.now()}`,
        orderNumber: order.orderNumber,
        customerName: order.customerName,
        customerPhone: order.customerPhone,
        message: `Prescription rejected: ${cleanReason}`,
        timestamp: now,
      };

      return {
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                prescriptionVerified: false,
                rejectionReason: cleanReason,
                status: "cancelled",
                paymentStatus:
                  o.paymentMethod === "razorpay" ? "refunded" : o.paymentStatus,
              }
            : o
        ),
        orderLogs: [audit, ...prev.orderLogs].slice(0, 50),
        notifications: [notif, ...prev.notifications].slice(0, 30),
      };
    });
  }, []);

  const assignRider = useCallback((orderId: string, riderId: string) => {
    updateClientState((prev) => {
      const order = prev.orders.find((o) => o.id === orderId);
      if (!order || !riderId) return prev;
      const rider = prev.staff.find((s) => s.id === riderId);
      const now = formatNow();

      const audit: OrderAuditLog = {
        id: `ordlog-${Date.now()}`,
        orderId: order.id,
        orderNumber: order.orderNumber,
        fromStatus: order.status,
        toStatus: "assigned",
        actorName: prev.session?.name ?? "Store Manager",
        actorRole: prev.session?.role ?? "store_manager",
        note: `Assigned to ${rider?.name ?? riderId}`,
        timestamp: now,
      };

      return {
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? { ...o, assignedRiderId: riderId, status: "assigned" }
            : o
        ),
        orderLogs: [audit, ...prev.orderLogs].slice(0, 50),
      };
    });
  }, []);

  const confirmCodCollection = useCallback((orderId: string) => {
    updateClientState((prev) => {
      const order = prev.orders.find((o) => o.id === orderId);
      if (!order || order.paymentMethod !== "cod" || order.codCollected) {
        return prev;
      }
      const now = formatNow();

      const txn: FinancialTransaction = {
        id: `txn-${Date.now()}`,
        orderId: order.id,
        orderNumber: order.orderNumber,
        storeId: order.storeId,
        method: "cod",
        amount: order.totalAmount,
        status: "collected_cod",
        reference: `COD-${order.orderNumber}`,
        timestamp: now,
      };

      return {
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                codCollected: true,
                codCollectedAt: now,
                paymentStatus: "collected_cod",
              }
            : o
        ),
        transactions: [txn, ...prev.transactions].slice(0, 50),
      };
    });
  }, []);

  const recordPurchase = useCallback(
    (input: {
      supplierName: string;
      invoiceNumber: string;
      storeId: string;
      medicineId: string;
      quantity: number;
      unitCost: number;
      newExpiryDate: string;
    }) => {
      updateClientState((prev) => {
        const med = prev.medicines.find((m) => m.id === input.medicineId);
        const store = prev.stores.find((s) => s.id === input.storeId);
        if (!med || !store || input.quantity <= 0) return prev;

        const now = formatNow();
        const prevQty = med.stockByStore[store.id] ?? 0;
        const newQty = prevQty + input.quantity;
        const actorName = prev.session?.name ?? "Staff";

        const purchase: PurchaseRecord = {
          id: `pur-${Date.now()}`,
          supplierName: input.supplierName.trim(),
          invoiceNumber: input.invoiceNumber.trim(),
          storeId: store.id,
          storeCode: store.code,
          medicineId: med.id,
          medicineName: med.name,
          quantity: input.quantity,
          unitCost: input.unitCost,
          totalCost: input.quantity * input.unitCost,
          newExpiryDate: input.newExpiryDate || med.expiryDate,
          recordedBy: actorName,
          timestamp: now,
        };

        const invLog: InventoryAuditLog = {
          id: `inv-${Date.now()}`,
          medicineId: med.id,
          medicineName: med.name,
          storeId: store.id,
          storeCode: store.code,
          previousQty: prevQty,
          newQty,
          delta: input.quantity,
          actorName: `${actorName} (Purchase ${purchase.invoiceNumber})`,
          actorRole: prev.session?.role ?? "store_manager",
          timestamp: now,
        };

        return {
          ...prev,
          medicines: prev.medicines.map((m) =>
            m.id === med.id
              ? {
                  ...m,
                  expiryDate: input.newExpiryDate || m.expiryDate,
                  stockByStore: {
                    ...m.stockByStore,
                    [store.id]: newQty,
                  },
                }
              : m
          ),
          purchases: [purchase, ...prev.purchases].slice(0, 50),
          inventoryLogs: [invLog, ...prev.inventoryLogs].slice(0, 50),
        };
      });
    },
    []
  );

  const submitCodSettlement = useCallback(
    (riderId: string, storeId: string) => {
      updateClientState((prev) => {
        const rider = prev.staff.find((s) => s.id === riderId);
        if (!rider) return prev;

        // Collect all COD orders collected by this rider for this store not yet in a settlement
        const settledOrderIds = new Set(
          prev.codSettlements.flatMap((s) => s.orderIds)
        );
        const eligibleOrders = prev.orders.filter(
          (o) =>
            o.assignedRiderId === riderId &&
            o.storeId === storeId &&
            o.paymentMethod === "cod" &&
            o.codCollected &&
            !settledOrderIds.has(o.id)
        );

        if (eligibleOrders.length === 0) return prev;

        const amount = eligibleOrders.reduce((sum, o) => sum + o.totalAmount, 0);
        const settlement: CodSettlement = {
          id: `codset-${Date.now()}`,
          riderId,
          riderName: rider.name,
          storeId,
          orderIds: eligibleOrders.map((o) => o.id),
          orderNumbers: eligibleOrders.map((o) => o.orderNumber),
          amount,
          status: "pending_handover",
          submittedAt: formatNow(),
        };

        return {
          ...prev,
          codSettlements: [settlement, ...prev.codSettlements],
        };
      });
    },
    []
  );

  const verifyCodSettlement = useCallback((settlementId: string) => {
    updateClientState((prev) => ({
      ...prev,
      codSettlements: prev.codSettlements.map((s) =>
        s.id === settlementId
          ? {
              ...s,
              status: "settled",
              settledAt: formatNow(),
              settledBy: prev.session?.name ?? "Store Manager",
            }
          : s
      ),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    clientState = DEFAULT_STATE;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    listeners.forEach((l) => l());
  }, []);

  const value = useMemo<PortalContextValue>(
    () => ({
      ...state,
      hydrated,
      setSession,
      authenticateWithPassword,
      updateStaffPassword,
      addStaffMember,
      toggleStaffActive,
      addStore,
      logout,
      updateMedicineStock,
      addMedicine,
      toggleLabTestStore,
      addLabTest,
      toggleStoreOpen,
      toggleRiderOnline,
      approvePrescription,
      rejectPrescription,
      updateOrderStatus,
      assignRider,
      confirmCodCollection,
      recordPurchase,
      submitCodSettlement,
      verifyCodSettlement,
      resetDemoData,
    }),
    [
      state,
      hydrated,
      setSession,
      authenticateWithPassword,
      updateStaffPassword,
      addStaffMember,
      toggleStaffActive,
      addStore,
      logout,
      updateMedicineStock,
      addMedicine,
      toggleLabTestStore,
      addLabTest,
      toggleStoreOpen,
      toggleRiderOnline,
      approvePrescription,
      rejectPrescription,
      updateOrderStatus,
      assignRider,
      confirmCodCollection,
      recordPurchase,
      submitCodSettlement,
      verifyCodSettlement,
      resetDemoData,
    ]
  );

  return (
    <PortalContext.Provider value={value}>{children}</PortalContext.Provider>
  );
}

/** Hook to access the PHARMACYWALA'S portal state and actions. */
export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) {
    throw new Error("usePortal must be used inside PortalProvider");
  }
  return ctx;
}

/** Compute discounted selling price in INR rounded to nearest rupee. */
export function getSellingPrice(mrp: number, discountPercent: number): number {
  return Math.round(mrp * (1 - discountPercent / 100));
}
