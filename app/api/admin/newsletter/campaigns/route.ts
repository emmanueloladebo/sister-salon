import crypto from "crypto";
import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { listSubscribers } from "@/lib/db";
import { formatSenderFrom } from "@/lib/email";
import {
  renderNewsletterHtml,
  type NewsletterCampaignRecord,
  type NewsletterStyle,
} from "@/lib/newsletter";

const LOCAL_FILE = path.join(process.cwd(), ".data", "newsletter-campaigns.json");

function isSupabaseConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

function getSbHeaders(): HeadersInit {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  const headers: Record<string, string> = {
    apikey: key,
    "Content-Type": "application/json",
    Prefer: "return=representation",
  };
  if (!key.startsWith("sb_secret_")) {
    headers.Authorization = `Bearer ${key}`;
  }
  return headers;
}

async function sbCampaigns<T>(endpoint: string, init?: RequestInit): Promise<T> {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL!.replace(/\/$/, "");
  const res = await fetch(`${base}/rest/v1/${endpoint}`, {
    ...init,
    headers: { ...getSbHeaders(), ...(init?.headers || {}) },
    cache: "no-store",
  });
  if (!res.ok) {
    const txt = await res.text().catch(() => "");
    throw new Error(`Supabase (${res.status}): ${txt}`);
  }
  if (res.status === 204) return [] as unknown as T;
  return (await res.json()) as T;
}

function readLocalCampaigns(): NewsletterCampaignRecord[] {
  try {
    if (!fs.existsSync(LOCAL_FILE)) return [];
    const raw = fs.readFileSync(LOCAL_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalCampaigns(rows: NewsletterCampaignRecord[]) {
  const dir = path.dirname(LOCAL_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(LOCAL_FILE, JSON.stringify(rows, null, 2), "utf8");
}

async function listCampaignsSafe(): Promise<{
  campaigns: NewsletterCampaignRecord[];
  storageReady: boolean;
}> {
  if (isSupabaseConfigured()) {
    try {
      const rows = await sbCampaigns<NewsletterCampaignRecord[]>(
        "newsletter_campaigns?select=*&order=updated_at.desc"
      );
      return { campaigns: rows, storageReady: true };
    } catch {
      // Fallback gracefully if supabase/newsletters.sql has not been run yet
      return { campaigns: readLocalCampaigns(), storageReady: false };
    }
  }
  return { campaigns: readLocalCampaigns(), storageReady: true };
}

async function saveCampaign(
  input: Partial<NewsletterCampaignRecord> & { subject: string }
): Promise<NewsletterCampaignRecord> {
  const now = new Date().toISOString();
  const payload = {
    subject: input.subject.trim(),
    preheader: (input.preheader || "").trim(),
    body: input.body || "",
    cta_label: (input.cta_label || "Book an appointment").trim(),
    cta_url: (
      input.cta_url || "https://sister-salon.vercel.app/book"
    ).trim(),
    style: (input.style || "editorial") as NewsletterStyle,
    segment_id: input.segment_id || null,
    segment_name: input.segment_name || null,
    status: input.status || "draft",
    recipient_count: input.recipient_count ?? 0,
    resend_broadcast_id: input.resend_broadcast_id || null,
    sent_at: input.sent_at || null,
    updated_at: now,
  };

  if (isSupabaseConfigured()) {
    try {
      if (input.id) {
        const rows = await sbCampaigns<NewsletterCampaignRecord[]>(
          `newsletter_campaigns?id=eq.${encodeURIComponent(input.id)}`,
          { method: "PATCH", body: JSON.stringify(payload) }
        );
        if (rows[0]) return rows[0];
      }
      const rows = await sbCampaigns<NewsletterCampaignRecord[]>(
        "newsletter_campaigns",
        {
          method: "POST",
          body: JSON.stringify({ ...payload, created_at: now }),
        }
      );
      return rows[0];
    } catch {
      // Fall through to local file
    }
  }

  const rows = readLocalCampaigns();
  if (input.id) {
    const idx = rows.findIndex((r) => r.id === input.id);
    if (idx !== -1) {
      rows[idx] = { ...rows[idx], ...payload };
      writeLocalCampaigns(rows);
      return rows[idx];
    }
  }
  const created: NewsletterCampaignRecord = {
    id: crypto.randomUUID(),
    ...payload,
    created_at: now,
  };
  writeLocalCampaigns([created, ...rows]);
  return created;
}

async function fetchResendSegments(): Promise<
  Array<{ id: string; name: string; created_at?: string }>
> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return [];
  try {
    const res = await fetch("https://api.resend.com/audiences", {
      headers: { Authorization: `Bearer ${apiKey}` },
      cache: "no-store",
    });
    if (!res.ok) return [];
    const data = (await res.json()) as {
      data?: Array<{ id: string; name: string; created_at?: string }>;
    };
    return Array.isArray(data.data) ? data.data : [];
  } catch {
    return [];
  }
}

export async function GET() {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const [{ campaigns, storageReady }, segments] = await Promise.all([
    listCampaignsSafe(),
    fetchResendSegments(),
  ]);
  return NextResponse.json({
    campaigns,
    segments,
    storageReady,
    resendConfigured: Boolean(process.env.RESEND_API_KEY),
    groqConfigured: Boolean(process.env.GROQ_API_KEY),
    fromEmail: formatSenderFrom(process.env.RESEND_FROM_EMAIL),
  });
}

export async function POST(req: NextRequest) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      action?: "save_draft" | "create_segment" | "sync_subscribers";
      name?: string;
      segment_id?: string;
      campaign?: Partial<NewsletterCampaignRecord> & { subject?: string };
    };

    if (body.action === "create_segment") {
      const apiKey = process.env.RESEND_API_KEY;
      if (!apiKey) {
        return NextResponse.json(
          { error: "RESEND_API_KEY is not configured." },
          { status: 400 }
        );
      }
      const name = (body.name || "").trim();
      if (!name) {
        return NextResponse.json(
          { error: "Segment name is required." },
          { status: 400 }
        );
      }
      const res = await fetch("https://api.resend.com/audiences", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        id?: string;
        name?: string;
        message?: string;
      };
      if (!res.ok) {
        return NextResponse.json(
          { error: json.message || "Could not create Resend segment." },
          { status: res.status }
        );
      }
      return NextResponse.json({ segment: json });
    }

    if (body.action === "sync_subscribers") {
      const apiKey = process.env.RESEND_API_KEY;
      if (!apiKey || !body.segment_id) {
        return NextResponse.json(
          { error: "Resend API key and segment ID are required." },
          { status: 400 }
        );
      }
      const subscribers = (await listSubscribers()).filter(
        (s) => s.status === "subscribed"
      );
      let synced = 0;
      for (const sub of subscribers) {
        const res = await fetch(
          `https://api.resend.com/audiences/${encodeURIComponent(
            body.segment_id
          )}/contacts`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${apiKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ email: sub.email, unsubscribed: false }),
          }
        );
        if (res.ok) synced++;
      }
      return NextResponse.json({ synced, total: subscribers.length });
    }

    // Default: save draft
    const c = body.campaign;
    if (!c?.subject?.trim()) {
      return NextResponse.json(
        { error: "Subject line is required to save a draft." },
        { status: 400 }
      );
    }
    const saved = await saveCampaign({ ...c, subject: c.subject });
    return NextResponse.json({ campaign: saved });
  } catch (err) {
    console.error("Newsletter POST error:", err);
    return NextResponse.json(
      { error: "Could not complete request." },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "RESEND_API_KEY is not configured yet." },
      { status: 400 }
    );
  }

  const fromEmail = formatSenderFrom(process.env.RESEND_FROM_EMAIL);

  try {
    const body = (await req.json()) as {
      mode: "test" | "send";
      to?: string;
      campaign: Partial<NewsletterCampaignRecord> & {
        subject: string;
        body: string;
      };
    };

    const c = body.campaign;
    if (!c?.subject?.trim() || !c?.body?.trim()) {
      return NextResponse.json(
        { error: "Subject and body are required before sending." },
        { status: 400 }
      );
    }

    const html = renderNewsletterHtml({
      subject: c.subject,
      preheader: c.preheader,
      body: c.body,
      ctaLabel: c.cta_label,
      ctaUrl: c.cta_url,
      style: c.style,
    });

    if (body.mode === "test") {
      const toEmail = (body.to || session.email || "").trim();
      if (!toEmail) {
        return NextResponse.json(
          { error: "Enter a test email address." },
          { status: 400 }
        );
      }
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          subject: `[Test] ${c.subject}`,
          html,
        }),
      });
      if (!res.ok) {
        const txt = await res.text().catch(() => "");
        console.error("Resend test email failed:", txt);
        return NextResponse.json(
          { error: "Could not send test email via Resend." },
          { status: 502 }
        );
      }
      return NextResponse.json({ ok: true, sentTo: toEmail });
    }

    // Production broadcast send to Resend Segment / Audience ID
    if (!c.segment_id) {
      return NextResponse.json(
        { error: "Choose a Resend Segment ID before sending." },
        { status: 400 }
      );
    }

    const createRes = await fetch("https://api.resend.com/broadcasts", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        audience_id: c.segment_id,
        from: fromEmail,
        subject: c.subject,
        html,
        name: c.subject,
      }),
    });

    const createJson = (await createRes.json().catch(() => ({}))) as {
      id?: string;
      message?: string;
    };

    if (!createRes.ok || !createJson.id) {
      console.error("Resend broadcast create failed:", createJson);
      return NextResponse.json(
        { error: createJson.message || "Could not create Resend broadcast." },
        { status: 502 }
      );
    }

    const sendRes = await fetch(
      `https://api.resend.com/broadcasts/${encodeURIComponent(
        createJson.id
      )}/send`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}` },
      }
    );

    if (!sendRes.ok) {
      const txt = await sendRes.text().catch(() => "");
      console.error("Resend broadcast send failed:", txt);
      return NextResponse.json(
        { error: "Broadcast created in Resend, but sending failed." },
        { status: 502 }
      );
    }

    const activeSubs = (await listSubscribers()).filter(
      (s) => s.status === "subscribed"
    ).length;

    const saved = await saveCampaign({
      ...c,
      status: "sent",
      recipient_count: activeSubs,
      resend_broadcast_id: createJson.id,
      sent_at: new Date().toISOString(),
    });

    return NextResponse.json({
      ok: true,
      broadcastId: createJson.id,
      campaign: saved,
    });
  } catch (err) {
    console.error("Newsletter send error:", err);
    return NextResponse.json(
      { error: "Could not send newsletter." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const id = new URL(req.url).searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  if (isSupabaseConfigured()) {
    try {
      await sbCampaigns(
        `newsletter_campaigns?id=eq.${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      return NextResponse.json({ ok: true });
    } catch {
      // Fall through to local file
    }
  }
  const rows = readLocalCampaigns().filter((r) => r.id !== id);
  writeLocalCampaigns(rows);
  return NextResponse.json({ ok: true });
}
