import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const contactSchema = z.object({
  name: z.string().trim().min(2),
  email: z.string().email(),
  message: z.string().min(10).max(1100),
  website: z.string().max(0).optional()
});

export async function POST(request: NextRequest) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  const parsed = contactSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", issues: parsed.error.issues },
      { status: 422 }
    );
  }

  const { name, email, message } = parsed.data;

  // TODO: Replace the console.log below with your email provider.
  //
  // Option A — Resend:
  //   import { Resend } from "resend";
  //   const resend = new Resend(process.env.RESEND_API_KEY);
  //   await resend.emails.send({
  //     from: "noreply@darktech.example",
  //     to: "hello@darktech.example",
  //     subject: `New enquiry from ${name}`,
  //     text: `Name: ${name}\nEmail: ${email}\n\n${message}`
  //   });
  //
  // Option B — Nodemailer:
  //   import nodemailer from "nodemailer";
  //   const transporter = nodemailer.createTransport({ ... });
  //   await transporter.sendMail({ from, to, subject, text });

  console.log("[contact]", { name, email, message });

  return NextResponse.json({ success: true }, { status: 200 });
}
