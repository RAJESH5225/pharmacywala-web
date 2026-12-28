"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  ChevronDown,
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
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (hydrated && !session) {
      router.replace("/login");
    }
  }, [hydrated, session, router]);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    router.replace("/login");
  };

  if (!hydrated || !session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F6F2] text-sm text-[#7B8980]">
        Checking account session...
      </div>
    );
  }

  const isForbidden = !allowedRoles.includes(session.role);
  const navItems = ROLE_NAV[session.role];
  const initials = session.name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const roleLabel =
    session.role === "owner"
      ? "Owner"
      : session.role === "store_manager"
        ? "Manager"
        : "Delivery";

  return (
    <div className="min-h-screen bg-[#F4F6F2] text-[#202B26] flex flex-col">
      <header className="sticky top-0 z-30 bg-[#FFFFFF] border-b border-[#E4E9E4]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1 lg:flex-initial">
            <Link
              href={getHomeForRole(session.role)}
              className="h-9 w-9 sm:h-10 sm:w-10 rounded-2xl overflow-hidden border border-[#E4E9E4] bg-[#FFFFFF] flex items-center justify-center shrink-0"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/icons/icon.webp"
                alt="PHARMACYWALA'S"
                className="h-full w-full object-cover"
              />
            </Link>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-lg font-bold text-[#202B26] leading-tight truncate">
                {title}
              </h1>
              <p className="text-[11px] sm:text-xs text-[#7B8980] truncate">
                {subtitle}
              </p>
            </div>
          </div>

          <div
            ref={menuRef}
            className="relative flex items-center lg:order-3 shrink-0"
          >
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="flex items-center gap-2 pl-1.5 pr-2.5 py-1.5 rounded-full bg-[#F4F6F2] border border-[#E4E9E4] hover:border-[#286653] transition cursor-pointer"
            >
              <span className="h-7 w-7 rounded-full bg-[#286653] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                {initials}
              </span>
              <span className="hidden sm:inline text-xs font-semibold text-[#202B26] max-w-[110px] truncate">
                {session.name}
              </span>
              <span className="hidden md:inline-block px-2 py-0.5 rounded-full bg-[#E5EEE7] text-[#286653] text-[10px] font-bold">
                {roleLabel}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#7B8980] transition-transform ${
                  menuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-full mt-2 w-64 rounded-2xl bg-[#FFFFFF] border border-[#E4E9E4] shadow-lg p-2 z-50">
                <div className="px-3 py-2.5 border-b border-[#E4E9E4]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#202B26] truncate">
                      {session.name}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#E5EEE7] text-[#286653] text-[10px] font-bold shrink-0">
                      {roleLabel}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#7B8980] truncate mt-0.5">
                    {session.email}
                  </p>
                </div>

                <div className="pt-1.5 space-y-1">
                  <button
                    type="button"
                    onClick={() => {
                      resetDemoData();
                      setMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#202B26] hover:bg-[#F4F6F2] transition cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-[#7B8980]" />
                    <span>Reset Demo Data</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#D65D59] hover:bg-[#D65D59]/10 transition cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <nav
            className={`w-full lg:w-auto lg:order-2 grid ${
              navItems.length === 4 ? "grid-cols-4" : "grid-cols-1"
            } sm:flex items-center gap-1 sm:gap-1.5 bg-[#F4F6F2] border border-[#E4E9E4] p-1 rounded-2xl`}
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
                      ? "bg-[#286653] text-white"
                      : "text-[#7B8980] hover:text-[#202B26]"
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
          <div className="max-w-md mx-auto mt-12 bg-[#FFFFFF] rounded-3xl border border-[#E4E9E4] p-8 text-center space-y-4">
            <div className="h-12 w-12 rounded-2xl bg-[#F4F6F2] border border-[#E4E9E4] text-[#202B26] flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-[#202B26]">
              Access Restricted
            </h2>
            <p className="text-sm text-[#7B8980]">
              Your account ({session.role.replace("_", " ")}) can only access
              its own portal.
            </p>
            <Link
              href={getHomeForRole(session.role)}
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#286653] text-white text-sm font-semibold"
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
