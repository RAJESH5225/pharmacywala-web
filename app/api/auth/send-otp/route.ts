import { NextResponse } from "next/server";
import { Resend } from "resend";
import { INITIAL_STAFF } from "@/lib/mock-data";
import { createOtpForEmail } from "@/lib/otp-store";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string };
    const email = body.email?.trim().toLowerCase() ?? "";

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const staff = INITIAL_STAFF.find(
      (s) => s.email.toLowerCase() === email && s.active
    );
    if (!staff) {
      return NextResponse.json(
        {
          error:
            "No active PHARMACYWALA'S staff account found for this email. Use one of the demo staff accounts below.",
        },
        { status: 404 }
      );
    }

    const otp = createOtpForEmail(email);
    const apiKey = process.env.RESEND_API_KEY;

    if (apiKey) {
      const resend = new Resend(apiKey);
      const from =
        process.env.RESEND_FROM_EMAIL ?? "PHARMACYWALA'S <onboarding@resend.dev>";

      const { error } = await resend.emails.send({
        from,
        to: [email],
        subject: `${otp} is your PHARMACYWALA'S verification code`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 16px;">
            <h2 style="color: #181920; margin: 0 0 8px;">PHARMACYWALA'S Staff Portal</h2>
            <p style="color: #475569; font-size: 14px; margin: 0 0 20px;">
              Hi ${staff.name}, use the 6-digit code below to sign in to your <strong>${staff.role.replace("_", " ")}</strong> account:
            </p>
            <div style="background: #DAD1FF; border: 1px solid #BFB2FC; border-radius: 12px; padding: 16px; text-align: center; font-size: 28px; font-weight: 700; letter-spacing: 6px; color: #181920;">
              ${otp}
            </div>
            <p style="color: #64748b; font-size: 12px; margin: 20px 0 0;">
              This code expires in 5 minutes. If you did not request this, you can safely ignore this email.
            </p>
          </div>
        `,
      });

      if (error) {
        return NextResponse.json(
          { error: error.message || "Failed to send verification email via Resend." },
          { status: 502 }
        );
      }

      return NextResponse.json({
        ok: true,
        demoMode: false,
        message: `Verification code sent to ${email} via Resend.`,
      });
    }

    // Local preview fallback when RESEND_API_KEY is not configured yet
    return NextResponse.json({
      ok: true,
      demoMode: true,
      devOtp: otp,
      message: "Demo mode: RESEND_API_KEY is not set yet. Use the code shown on screen.",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to process OTP request." },
      { status: 500 }
    );
  }
}
