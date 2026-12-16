import { NextResponse } from "next/server";
import { INITIAL_STAFF } from "@/lib/mock-data";
import { verifyOtpForEmail } from "@/lib/otp-store";
import { PortalSession } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string; otp?: string };
    const email = body.email?.trim().toLowerCase() ?? "";
    const otp = body.otp?.trim() ?? "";

    if (!email || otp.length !== 6) {
      return NextResponse.json(
        { error: "Please enter your email and 6-digit OTP code." },
        { status: 400 }
      );
    }

    const result = verifyOtpForEmail(email, otp);
    if (!result.valid) {
      return NextResponse.json(
        { error: result.reason ?? "Invalid verification code." },
        { status: 401 }
      );
    }

    const staff = INITIAL_STAFF.find(
      (s) => s.email.toLowerCase() === email && s.active
    );
    if (!staff) {
      return NextResponse.json(
        { error: "Staff account not found." },
        { status: 404 }
      );
    }

    const session: PortalSession = {
      email: staff.email,
      name: staff.name,
      role: staff.role,
      storeId: staff.storeId,
      staffId: staff.id,
    };

    return NextResponse.json({ ok: true, session });
  } catch {
    return NextResponse.json(
      { error: "Unable to verify OTP." },
      { status: 500 }
    );
  }
}
