import { NextRequest, NextResponse } from "next/server";
import { createContactMessage } from "@/lib/db";
import { sendContactAdminEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      name?: string;
      contact?: string;
      topic?: string;
      message?: string;
    };

    const name = (body.name || "").trim();
    const contact = (body.contact || "").trim();
    const topic = (body.topic || "General question").trim();
    const message = (body.message || "").trim();

    if (!name || !contact || !message) {
      return NextResponse.json(
        { error: "Please fill in your name, contact detail, and message." },
        { status: 400 }
      );
    }

    const saved = await createContactMessage({ name, contact, topic, message });
    await sendContactAdminEmail({ name, contact, topic, message });

    return NextResponse.json({ ok: true, id: saved.id });
  } catch (err) {
    console.error("[api/contact:POST]", err);
    return NextResponse.json(
      { error: "Could not send your message. Please try WhatsApp instead." },
      { status: 500 }
    );
  }
}
