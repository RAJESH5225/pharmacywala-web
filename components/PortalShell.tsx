"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  LogOut,
  RotateCcw,
  Store,
  Truck,
} from "lucide-react";
import { usePortal } from "@/lib/portal-store";

interface PortalShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: "/admin", label: "Owner (/admin)", icon: Building2 },
  { href: "/store", label: "Store (/store)", icon: Store },
  { href: "/delivery", label: "Delivery (/delivery)", icon: Truck },
];

/** Shared responsive navigation shell for Owner, Store Manager, and Delivery portals. */
export function PortalShell({ title, subtitle, children }: PortalShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { session, logout, resetDemoData } = usePortal();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-[#F5F6F8] flex flex-col">
      <header className="sticky top-0 z-30 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="h-10 w-10 rounded-2xl bg-[#009DE0] text-white flex items-center justify-center font-bold text-sm shrink-0"
            >
              PW
            </Link>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-[#181920] leading-tight">
                {title}
              </h1>
              <p className="text-xs text-slate-500">{subtitle}</p>
            </div>
          </div>

          <nav className="flex items-center gap-1.5 bg-[#F5F4F0] p-1 rounded-2xl">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                    active
                      ? "bg-[#181920] text-white"
                      : "text-slate-600 hover:text-[#181920]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{item.label}</span>
                  <span className="sm:hidden">
                    {item.label.split(" ")[0]}
                  </span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {session && (
              <div className="hidden md:flex flex-col items-end mr-1">
                <span className="text-xs font-semibold text-[#181920]">
                  {session.name}
                </span>
                <span className="text-[11px] text-slate-500">
                  {session.email}
                </span>
              </div>
            )}
            <button
              type="button"
              onClick={resetDemoData}
              title="Reset demo data"
              className="p-2 rounded-full bg-[#F5F4F0] hover:bg-gray-200 text-slate-700 transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#F5F4F0] hover:bg-[#DAD1FF] text-xs font-semibold text-[#181920] transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {children}
      </main>
    </div>
  );
}
