"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { usePortal } from "@/lib/portal-store";

export default function HomePage() {
  const router = useRouter();
  const { session, hydrated } = usePortal();

  useEffect(() => {
    if (!hydrated) return;
    if (!session) {
      router.replace("/login");
      return;
    }
    if (session.role === "owner") router.replace("/admin");
    else if (session.role === "store_manager") router.replace("/store");
    else router.replace("/delivery");
  }, [hydrated, session, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAF5DC] text-sm text-[#716957]">
      Loading PharmacyWala Portal...
    </div>
  );
}
