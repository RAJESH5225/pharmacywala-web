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
  INITIAL_STAFF,
  INITIAL_STORES,
} from "./mock-data";
import {
  LabTestItem,
  MedicineItem,
  OrderStatus,
  PharmacyOrder,
  PharmacyStore,
  PortalSession,
  StaffMember,
} from "./types";

interface PortalState {
  session: PortalSession | null;
  stores: PharmacyStore[];
  staff: StaffMember[];
  medicines: MedicineItem[];
  labTests: LabTestItem[];
  orders: PharmacyOrder[];
}

interface PortalContextValue extends PortalState {
  hydrated: boolean;
  setSession: (session: PortalSession | null) => void;
  logout: () => void;
  updateMedicineStock: (medId: string, storeId: string, newQty: number) => void;
  addMedicine: (medicine: Omit<MedicineItem, "id">) => void;
  toggleLabTestStore: (labId: string, storeId: string) => void;
  addLabTest: (labTest: Omit<LabTestItem, "id">) => void;
  approvePrescription: (orderId: string) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  assignRider: (orderId: string, riderId: string) => void;
  resetDemoData: () => void;
}

const STORAGE_KEY = "pharmacywala_portal_v1";

const DEFAULT_STATE: PortalState = {
  session: null,
  stores: INITIAL_STORES,
  staff: INITIAL_STAFF,
  medicines: INITIAL_MEDICINES,
  labTests: INITIAL_LAB_TESTS,
  orders: INITIAL_ORDERS,
};

let clientState: PortalState | null = null;
const listeners = new Set<() => void>();

function readClientState(): PortalState {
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

  const logout = useCallback(() => {
    updateClientState((prev) => ({ ...prev, session: null }));
  }, []);

  const updateMedicineStock = useCallback(
    (medId: string, storeId: string, newQty: number) => {
      const clamped = Math.max(0, Math.round(newQty));
      updateClientState((prev) => ({
        ...prev,
        medicines: prev.medicines.map((m) =>
          m.id === medId
            ? { ...m, stockByStore: { ...m.stockByStore, [storeId]: clamped } }
            : m
        ),
      }));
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

  const approvePrescription = useCallback((orderId: string) => {
    updateClientState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? { ...o, prescriptionVerified: true, status: "accepted" }
          : o
      ),
    }));
  }, []);

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      updateClientState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status,
                paymentStatus:
                  status === "delivered" ? "paid" : o.paymentStatus,
              }
            : o
        ),
      }));
    },
    []
  );

  const assignRider = useCallback((orderId: string, riderId: string) => {
    updateClientState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId ? { ...o, assignedRiderId: riderId } : o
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
      logout,
      updateMedicineStock,
      addMedicine,
      toggleLabTestStore,
      addLabTest,
      approvePrescription,
      updateOrderStatus,
      assignRider,
      resetDemoData,
    }),
    [
      state,
      hydrated,
      setSession,
      logout,
      updateMedicineStock,
      addMedicine,
      toggleLabTestStore,
      addLabTest,
      approvePrescription,
      updateOrderStatus,
      assignRider,
      resetDemoData,
    ]
  );

  return (
    <PortalContext.Provider value={value}>{children}</PortalContext.Provider>
  );
}

/** Hook to access the PharmacyWala portal state and actions. */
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
