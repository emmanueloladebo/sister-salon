import { NextRequest, NextResponse } from "next/server";
import { addSubscriber } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { email?: string; source?: string };
    const email = (body.email || "").trim().toLowerCase();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const result = await addSubscriber(email, body.source || "website");
    if (result.alreadySubscribed) {
      return NextResponse.json({
        ok: true,
        alreadySubscribed: true,
        message: "You are already on the list.",
      });
    }

    return NextResponse.json({
      ok: true,
      alreadySubscribed: false,
      message: "You're on the list. We'll only send updates worth reading.",
    });
  } catch (err) {
    console.error("[api/newsletter:POST]", err);
    return NextResponse.json(
      { error: "Could not save your email. Please try again." },
      { status: 500 }
    );
  }
}
