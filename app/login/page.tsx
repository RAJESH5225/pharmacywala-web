"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  KeyRound,
  Mail,
  ShieldCheck,
  Store,
  Truck,
} from "lucide-react";
import { usePortal } from "@/lib/portal-store";
import { PortalSession, UserRole } from "@/lib/types";

function getRouteForRole(role: UserRole): string {
  if (role === "owner") return "/admin";
  if (role === "store_manager") return "/store";
  return "/delivery";
}

export default function LoginPage() {
  const router = useRouter();
  const { session, setSession, staff, hydrated } = usePortal();

  const [step, setStep] = useState<"email" | "otp">("email");
  const [email, setEmail] = useState("owner@pharmacywala.in");
  const [otp, setOtp] = useState("");
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (hydrated && session) {
      router.replace(getRouteForRole(session.role));
    }
  }, [hydrated, session, router]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleSendOtp = async (targetEmail?: string) => {
    const emailToUse = (targetEmail ?? email).trim();
    setErrorMsg(null);
    setStatusMsg(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailToUse }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        demoMode?: boolean;
        devOtp?: string;
        message?: string;
        error?: string;
      };

      if (!res.ok) {
        setErrorMsg(data.error ?? "Failed to send verification code.");
        return;
      }

      setEmail(emailToUse);
      setStep("otp");
      setCooldown(30);
      setDevOtp(data.demoMode && data.devOtp ? data.devOtp : null);
      setStatusMsg(data.message ?? "6-digit code sent.");
    } catch {
      setErrorMsg("Network error while sending OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        session?: PortalSession;
        error?: string;
      };

      if (!res.ok || !data.session) {
        setErrorMsg(data.error ?? "Invalid verification code.");
        return;
      }

      setSession(data.session);
      router.push(getRouteForRole(data.session.role));
    } catch {
      setErrorMsg("Network error while verifying OTP.");
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = (role: UserRole) => {
    const member = staff.find((s) => s.role === role && s.active);
    if (!member) return;
    setSession({
      email: member.email,
      name: member.name,
      role: member.role,
      storeId: member.storeId,
      staffId: member.id,
    });
    router.push(getRouteForRole(member.role));
  };

  return (
    <div className="min-h-screen bg-[#F5F6F8] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl border border-gray-200 shadow-sm p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-11 w-11 rounded-2xl bg-[#009DE0] text-white flex items-center justify-center font-bold text-lg">
            PW
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#181920]">
              PharmacyWala Portal
            </h1>
            <p className="text-xs text-slate-500">
              Admin, Store Manager &amp; Delivery Sign-In
            </p>
          </div>
        </div>

        {step === "email" ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSendOtp();
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-sm font-medium text-[#181920] mb-1.5">
                Staff Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@pharmacywala.in"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-[#F5F6F8] text-sm text-[#181920] focus:outline-none focus:ring-2 focus:ring-[#009DE0] focus:bg-white"
                />
              </div>
            </div>

            {errorMsg && (
              <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-[#181920] text-white text-sm font-semibold flex items-center justify-center gap-2 hover:bg-black transition disabled:opacity-60 cursor-pointer"
            >
              {loading ? "Sending 6-digit code..." : "Send Verification Code"}
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 text-xs text-slate-500 pt-1">
              <ShieldCheck className="w-4 h-4 text-[#0B7A75] shrink-0" />
              <span>
                Powered by <strong>Resend</strong> 6-digit email OTP verification
              </span>
            </div>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="rounded-xl bg-[#F5F6F8] p-3 text-xs text-slate-600 flex items-center justify-between">
              <span>
                Code sent to <strong className="text-[#181920]">{email}</strong>
              </span>
              <button
                type="button"
                onClick={() => {
                  setStep("email");
                  setOtp("");
                  setDevOtp(null);
                  setErrorMsg(null);
                }}
                className="text-[#0284C7] font-medium hover:underline cursor-pointer"
              >
                Change
              </button>
            </div>

            {devOtp && (
              <div className="rounded-xl bg-[#DAD1FF] border border-[#BFB2FC] p-3 text-xs text-[#181920] flex items-center justify-between">
                <div>
                  <span className="font-semibold block">
                    Demo Mode (No RESEND_API_KEY)
                  </span>
                  <span>Use OTP: </span>
                  <strong className="font-mono text-sm tracking-widest">
                    {devOtp}
                  </strong>
                </div>
                <button
                  type="button"
                  onClick={() => setOtp(devOtp)}
                  className="px-2.5 py-1 rounded-lg bg-[#181920] text-white text-xs font-medium cursor-pointer"
                >
                  Auto-fill
                </button>
              </div>
            )}

            {statusMsg && !devOtp && (
              <div className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{statusMsg}</span>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-[#181920] mb-1.5">
                6-Digit Verification Code
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) =>
                    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  placeholder="Enter 6-digit OTP"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-[#F5F6F8] text-base font-mono tracking-[0.35em] text-[#181920] focus:outline-none focus:ring-2 focus:ring-[#009DE0] focus:bg-white"
                />
              </div>
            </div>

            {errorMsg && (
              <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || otp.length !== 6}
              className="w-full py-3 px-4 rounded-xl bg-[#009DE0] text-white text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#0284C7] transition disabled:opacity-50 cursor-pointer"
            >
              {loading ? "Verifying..." : "Verify & Open Portal"}
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="text-center">
              <button
                type="button"
                disabled={cooldown > 0 || loading}
                onClick={() => void handleSendOtp()}
                className="text-xs font-medium text-[#0284C7] disabled:text-slate-400 hover:underline cursor-pointer"
              >
                {cooldown > 0
                  ? `Resend code in ${cooldown}s`
                  : "Resend verification code"}
              </button>
            </div>
          </form>
        )}

        <div className="mt-7 pt-5 border-t border-gray-100">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
            Quick Demo Access (Skip OTP)
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => quickLogin("owner")}
              className="flex flex-col items-center gap-1.5 p-2.5 rounded-2xl bg-[#F5F4F0] hover:bg-[#DAD1FF] transition text-center cursor-pointer"
            >
              <Building2 className="w-4 h-4 text-[#181920]" />
              <span className="text-xs font-semibold text-[#181920]">Owner</span>
              <span className="text-[10px] text-slate-500">/admin</span>
            </button>
            <button
              type="button"
              onClick={() => quickLogin("store_manager")}
              className="flex flex-col items-center gap-1.5 p-2.5 rounded-2xl bg-[#F5F4F0] hover:bg-[#DAD1FF] transition text-center cursor-pointer"
            >
              <Store className="w-4 h-4 text-[#0284C7]" />
              <span className="text-xs font-semibold text-[#181920]">
                Manager
              </span>
              <span className="text-[10px] text-slate-500">/store</span>
            </button>
            <button
              type="button"
              onClick={() => quickLogin("delivery")}
              className="flex flex-col items-center gap-1.5 p-2.5 rounded-2xl bg-[#F5F4F0] hover:bg-[#DAD1FF] transition text-center cursor-pointer"
            >
              <Truck className="w-4 h-4 text-[#0B7A75]" />
              <span className="text-xs font-semibold text-[#181920]">
                Delivery
              </span>
              <span className="text-[10px] text-slate-500">/delivery</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
