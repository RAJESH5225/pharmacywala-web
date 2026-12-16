import crypto from "crypto";

interface OtpRecord {
  code: string;
  expiresAt: number;
}

const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes

// Persist across hot-reloads in dev mode
const globalForOtp = globalThis as unknown as {
  __pwOtpMap?: Map<string, OtpRecord>;
};

const otpMap = globalForOtp.__pwOtpMap ?? new Map<string, OtpRecord>();
globalForOtp.__pwOtpMap = otpMap;

/** Generate and store a 6-digit numeric OTP for the given email. */
export function createOtpForEmail(email: string): string {
  const normalized = email.trim().toLowerCase();
  const code = String(crypto.randomInt(100000, 999999));
  otpMap.set(normalized, {
    code,
    expiresAt: Date.now() + OTP_TTL_MS,
  });
  return code;
}

/** Verify a 6-digit OTP for the given email and consume it on success. */
export function verifyOtpForEmail(
  email: string,
  otp: string
): { valid: boolean; reason?: string } {
  const normalized = email.trim().toLowerCase();
  const record = otpMap.get(normalized);

  if (!record) {
    return { valid: false, reason: "No active OTP found. Please request a new code." };
  }
  if (Date.now() > record.expiresAt) {
    otpMap.delete(normalized);
    return { valid: false, reason: "OTP has expired. Please request a new code." };
  }
  if (record.code !== otp.trim()) {
    return { valid: false, reason: "Invalid 6-digit verification code." };
  }

  otpMap.delete(normalized);
  return { valid: true };
}
