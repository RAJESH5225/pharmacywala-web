export type ExpirySeverity = "expired" | "critical" | "warning" | "safe";

export interface ExpiryStatus {
  severity: ExpirySeverity;
  daysLeft: number;
  label: string;
  badgeClass: string;
}

/** Classify medicine expiry into Expired (<0d), Critical (<=30d), Warning (<=90d), or Safe (>90d). */
export function getExpiryStatus(expiryDate: string): ExpiryStatus {
  // Avoid calling new Date() during Next.js server prerendering
  if (typeof window === "undefined") {
    return {
      severity: "safe",
      daysLeft: 999,
      label: `Exp: ${expiryDate}`,
      badgeClass: "bg-[#FAF5DC] text-[#716957] border-[#EAE1C5]",
    };
  }

  const target = new Date(expiryDate);
  const now = new Date();
  const diffMs = target.getTime() - now.getTime();
  const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (Number.isNaN(daysLeft) || daysLeft < 0) {
    return {
      severity: "expired",
      daysLeft: daysLeft || 0,
      label: "Expired",
      badgeClass: "bg-red-100 text-red-800 border-red-300",
    };
  }
  if (daysLeft <= 30) {
    return {
      severity: "critical",
      daysLeft,
      label: `Exp in ${daysLeft}d`,
      badgeClass: "bg-red-100 text-red-800 border-red-300",
    };
  }
  if (daysLeft <= 90) {
    return {
      severity: "warning",
      daysLeft,
      label: `Exp in ${daysLeft}d`,
      badgeClass: "bg-amber-100 text-amber-900 border-amber-300",
    };
  }
  return {
    severity: "safe",
    daysLeft,
    label: `Exp: ${expiryDate}`,
    badgeClass: "bg-[#FAF5DC] text-[#716957] border-[#EAE1C5]",
  };
}
