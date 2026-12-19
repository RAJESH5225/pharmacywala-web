"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  ClipboardList,
  FileSpreadsheet,
  LayoutDashboard,
  Lock,
  LogOut,
  Package,
  RotateCcw,
  Truck,
  Users,
} from "lucide-react";
import { usePortal } from "@/lib/portal-store";
import { UserRole } from "@/lib/types";

interface PortalShellProps {
  title: string;
  subtitle: string;
  allowedRoles: UserRole[];
  children: React.ReactNode;
}

interface NavItem {
  href: string;
  label: string;
  shortLabel: string;
  icon: typeof Building2;
}

const ROLE_NAV: Record<UserRole, NavItem[]> = {
  owner: [
    { href: "/admin", label: "Dashboard", shortLabel: "Dashboard", icon: Building2 },
    { href: "/admin/inventory", label: "Manage Inventory", shortLabel: "Inventory", icon: Package },
    { href: "/admin/staff", label: "Staff & Passwords", shortLabel: "Staff", icon: Users },
    { href: "/admin/audit", label: "Audit & Logs", shortLabel: "Audit", icon: FileSpreadsheet },
  ],
  store_manager: [
    { href: "/store", label: "Shop Dashboard", shortLabel: "Dashboard", icon: LayoutDashboard },
    { href: "/store/orders", label: "Orders", shortLabel: "Orders", icon: ClipboardList },
    { href: "/store/inventory", label: "Manage Inventory", shortLabel: "Inventory", icon: Package },
    { href: "/store/riders", label: "Delivery Team", shortLabel: "Delivery", icon: Truck },
  ],
  delivery: [
    { href: "/delivery", label: "My Deliveries", shortLabel: "Deliveries", icon: Truck },
  ],
};

function getHomeForRole(role: UserRole): string {
  if (role === "owner") return "/admin";
  if (role === "store_manager") return "/store";
  return "/delivery";
}

/** Shared navigation shell enforcing strict per-account authentication and role-isolated menus. */
export function PortalShell({
  title,
  subtitle,
  allowedRoles,
  children,
}: PortalShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { session, hydrated, logout, resetDemoData } = usePortal();

  useEffect(() => {
    if (hydrated && !session) {
      router.replace("/login");
    }
  }, [hydrated, session, router]);

  const handleLogout = () => {
    logout();
    router.replace("/login");
  };

  if (!hydrated || !session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF5DC] text-sm text-[#716957]">
        Checking account session...
      </div>
    );
  }

  const isForbidden = !allowedRoles.includes(session.role);
  const navItems = ROLE_NAV[session.role];

  return (
    <div className="min-h-screen bg-[#FAF5DC] text-[#302B20] flex flex-col">
      <header className="sticky top-0 z-30 bg-[#FFFDF5] border-b border-[#EAE1C5]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1 lg:flex-initial">
            <Link
              href={getHomeForRole(session.role)}
              className="h-9 w-9 sm:h-10 sm:w-10 rounded-2xl bg-[#B88A32] text-white flex items-center justify-center font-bold text-xs sm:text-sm shrink-0"
            >
              PW
            </Link>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-lg font-bold text-[#302B20] leading-tight truncate">
                {title}
              </h1>
              <p className="text-[11px] sm:text-xs text-[#716957] truncate">
                {subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 lg:order-3 shrink-0">
            <div className="hidden md:flex flex-col items-end mr-1">
              <span className="text-xs font-semibold text-[#302B20]">
                {session.name}
              </span>
              <span className="text-[11px] text-[#716957] capitalize">
                {session.role.replace("_", " ")} · {session.email}
              </span>
            </div>
            <button
              type="button"
              onClick={resetDemoData}
              title="Reset demo data"
              className="p-2 rounded-full bg-[#FAF5DC] border border-[#EAE1C5] text-[#302B20] hover:bg-[#EAE1C5] transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-full bg-[#FAF5DC] border border-[#EAE1C5] hover:bg-[#B88A32] hover:text-white text-xs font-semibold text-[#302B20] transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>

          <nav
            className={`w-full lg:w-auto lg:order-2 grid ${
              navItems.length === 4 ? "grid-cols-4" : "grid-cols-1"
            } sm:flex items-center gap-1 sm:gap-1.5 bg-[#FAF5DC] border border-[#EAE1C5] p-1 rounded-2xl`}
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 px-1.5 sm:px-3 py-1.5 rounded-xl text-[10px] sm:text-xs font-semibold whitespace-nowrap transition ${
                    active
                      ? "bg-[#B88A32] text-white"
                      : "text-[#716957] hover:text-[#302B20]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="sm:hidden truncate max-w-full">
                    {item.shortLabel}
                  </span>
                  <span className="hidden sm:inline">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6">
        {isForbidden ? (
          <div className="max-w-md mx-auto mt-12 bg-[#FFFDF5] rounded-3xl border border-[#EAE1C5] p-8 text-center space-y-4">
            <div className="h-12 w-12 rounded-2xl bg-[#FAF5DC] border border-[#EAE1C5] text-[#B88A32] flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-[#302B20]">
              Access Restricted
            </h2>
            <p className="text-sm text-[#716957]">
              Your account ({session.role.replace("_", " ")}) can only access
              its own portal.
            </p>
            <Link
              href={getHomeForRole(session.role)}
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#B88A32] text-white text-sm font-semibold"
            >
              Go to My Account
            </Link>
          </div>
        ) : (
          children
        )}
      </main>
    </div>
  );
}
