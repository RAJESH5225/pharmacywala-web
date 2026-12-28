"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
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
  const {
    session,
    setSession,
    authenticateWithPassword,
    staff,
    hydrated,
  } = usePortal();

  const [authMode, setAuthMode] = useState<"password" | "otp">("password");
  const [step, setStep] = useState<"email" | "otp">("email");
  const [email, setEmail] = useState("owner@pharmacywala.in");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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

  const handlePasswordLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const result = authenticateWithPassword(email, password);
    if (!result.ok || !result.session) {
      setErrorMsg(result.error ?? "Invalid email or password.");
      return;
    }
    router.push(getRouteForRole(result.session.role));
  };

  const handleSendOtp = async () => {
    const emailToUse = email.trim();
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

  const fillDemoCredentials = (role: UserRole) => {
    const member = staff.find((s) => s.role === role && s.active);
    if (!member) return;
    setEmail(member.email);
    setPassword(member.password);
    setErrorMsg(null);
  };

  return (
    <div className="min-h-dvh bg-[#F4F6F2] flex items-center justify-center p-3 sm:p-4">
      <div className="w-full max-w-md bg-[#FFFFFF] rounded-2xl sm:rounded-3xl border border-[#E4E9E4] shadow-sm p-5 sm:p-8">
        <div>
        <div className="flex items-center gap-3 mb-4 sm:mb-5">
          <div className="h-11 w-11 rounded-2xl overflow-hidden border border-[#E4E9E4] bg-[#FFFFFF] flex items-center justify-center shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/icons/icon.webp"
              alt="PHARMACYWALA'S"
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#202B26]">
              PHARMACYWALA&apos;S Portal
            </h1>
            <p className="text-xs text-[#7B8980]">
              Admin, Store Manager &amp; Delivery Sign-In
            </p>
          </div>
        </div>

        {/* Auth Mode Switcher: Password (Default) vs Resend OTP */}
        <div className="grid grid-cols-2 gap-1.5 bg-[#F4F6F2] border border-[#E4E9E4] p-1 rounded-2xl mb-5">
          <button
            type="button"
            onClick={() => {
              setAuthMode("password");
              setErrorMsg(null);
            }}
            className={`py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${authMode === "password"
              ? "bg-[#286653] text-white"
              : "text-[#7B8980] hover:text-[#202B26]"
              }`}
          >
            Email &amp; Password
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthMode("otp");
              setStep("email");
              setErrorMsg(null);
            }}
            className={`py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${authMode === "otp"
              ? "bg-[#286653] text-white"
              : "text-[#7B8980] hover:text-[#202B26]"
              }`}
          >
            Resend Email OTP
          </button>
        </div>

        {authMode === "password" ? (
          <form onSubmit={handlePasswordLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#202B26] mb-1.5">
                Email ID
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#7B8980] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@pharmacywala.in"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#E4E9E4] bg-[#F4F6F2]/50 text-sm text-[#202B26] focus:outline-none focus:ring-2 focus:ring-[#286653] focus:bg-[#FFFFFF]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#202B26] mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#7B8980] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-10 py-3 rounded-xl border border-[#E4E9E4] bg-[#F4F6F2]/50 text-sm text-[#202B26] focus:outline-none focus:ring-2 focus:ring-[#286653] focus:bg-[#FFFFFF]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7B8980] cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              <p className="text-[11px] text-[#7B8980] mt-1.5">
                Passwords for Store Managers &amp; Delivery Partners are managed
                by the Admin.
              </p>
            </div>

            {errorMsg && (
              <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-xl bg-[#286653] text-white text-sm font-semibold flex items-center justify-center gap-2 hover:opacity-95 transition cursor-pointer"
            >
              Sign In to Portal
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        ) : step === "email" ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSendOtp();
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-sm font-medium text-[#202B26] mb-1.5">
                Staff Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#7B8980] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@pharmacywala.in"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#E4E9E4] bg-[#F4F6F2]/50 text-sm text-[#202B26] focus:outline-none focus:ring-2 focus:ring-[#286653] focus:bg-[#FFFFFF]"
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
              className="w-full py-3 px-4 rounded-xl bg-[#286653] text-white text-sm font-semibold flex items-center justify-center gap-2 hover:opacity-95 transition disabled:opacity-60 cursor-pointer"
            >
              {loading ? "Sending 6-digit code..." : "Send Verification Code"}
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 text-xs text-[#7B8980] pt-1">
              <ShieldCheck className="w-4 h-4 text-[#202B26] shrink-0" />
              <span>
                Powered by <strong>Resend</strong> 6-digit email OTP verification
              </span>
            </div>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="rounded-xl bg-[#F4F6F2] border border-[#E4E9E4] p-3 text-xs text-[#7B8980] flex items-center justify-between">
              <span>
                Code sent to <strong className="text-[#202B26]">{email}</strong>
              </span>
              <button
                type="button"
                onClick={() => {
                  setStep("email");
                  setOtp("");
                  setDevOtp(null);
                  setErrorMsg(null);
                }}
                className="text-[#202B26] font-semibold hover:underline cursor-pointer"
              >
                Change
              </button>
            </div>

            {devOtp && (
              <div className="rounded-xl bg-[#E5EEE7] border border-[#E4E9E4] p-3 text-xs text-[#202B26] flex items-center justify-between">
                <div>
                  <span className="font-semibold block">
                    Demo Mode (No RESEND_API_KEY)
                  </span>
                  <span>Use OTP: </span>
                  <strong className="font-mono text-sm tracking-widest text-[#202B26]">
                    {devOtp}
                  </strong>
                </div>
                <button
                  type="button"
                  onClick={() => setOtp(devOtp)}
                  className="px-2.5 py-1 rounded-lg bg-[#286653] text-white text-xs font-medium cursor-pointer"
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
              <label className="block text-sm font-medium text-[#202B26] mb-1.5">
                6-Digit Verification Code
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-[#7B8980] absolute left-3.5 top-1/2 -translate-y-1/2" />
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
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#E4E9E4] bg-[#F4F6F2]/50 text-base font-mono tracking-[0.35em] text-[#202B26] focus:outline-none focus:ring-2 focus:ring-[#286653] focus:bg-[#FFFFFF]"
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
              className="w-full py-3 px-4 rounded-xl bg-[#286653] text-white text-sm font-semibold flex items-center justify-center gap-2 hover:opacity-95 transition disabled:opacity-50 cursor-pointer"
            >
              {loading ? "Verifying..." : "Verify & Open Portal"}
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="text-center">
              <button
                type="button"
                disabled={cooldown > 0 || loading}
                onClick={() => void handleSendOtp()}
                className="text-xs font-medium text-[#202B26] disabled:text-[#7B8980]/50 hover:underline cursor-pointer"
              >
                {cooldown > 0
                  ? `Resend code in ${cooldown}s`
                  : "Resend verification code"}
              </button>
            </div>
          </form>
        )}
        </div>

        <div className="mt-4 pt-4 sm:mt-6 sm:pt-5 border-t border-[#E4E9E4]">
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => fillDemoCredentials("owner")}
              className="flex flex-col items-center gap-1 p-2.5 rounded-2xl bg-[#F4F6F2] border border-[#E4E9E4] shadow-[0_4px_12px_rgba(32,43,38,0.08)] hover:shadow-[0_6px_16px_rgba(40,102,83,0.14)] hover:border-[#286653] active:translate-y-0.5 transition text-center cursor-pointer"
            >
              <Building2 className="w-4 h-4 text-[#202B26]" />
              <span className="text-xs font-semibold text-[#202B26]">Admin</span>
              <span className="text-[10px] text-[#7B8980]">Admin@123</span>
            </button>
            <button
              type="button"
              onClick={() => fillDemoCredentials("store_manager")}
              className="flex flex-col items-center gap-1 p-2.5 rounded-2xl bg-[#F4F6F2] border border-[#E4E9E4] shadow-[0_4px_12px_rgba(32,43,38,0.08)] hover:shadow-[0_6px_16px_rgba(40,102,83,0.14)] hover:border-[#286653] active:translate-y-0.5 transition text-center cursor-pointer"
            >
              <Store className="w-4 h-4 text-[#202B26]" />
              <span className="text-xs font-semibold text-[#202B26]">
                Manager
              </span>
              <span className="text-[10px] text-[#7B8980]">Store@123</span>
            </button>
            <button
              type="button"
              onClick={() => fillDemoCredentials("delivery")}
              className="flex flex-col items-center gap-1 p-2.5 rounded-2xl bg-[#F4F6F2] border border-[#E4E9E4] shadow-[0_4px_12px_rgba(32,43,38,0.08)] hover:shadow-[0_6px_16px_rgba(40,102,83,0.14)] hover:border-[#286653] active:translate-y-0.5 transition text-center cursor-pointer"
            >
              <Truck className="w-4 h-4 text-[#202B26]" />
              <span className="text-xs font-semibold text-[#202B26]">
                Delivery
              </span>
              <span className="text-[10px] text-[#7B8980]">Rider@123</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
