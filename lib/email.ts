import { formatDuration, formatLagosDate, formatLagosTime, formatNaira } from "./format";

export const EMAIL_SENDER_NAME = "The Salon Sisters";

export function formatSenderFrom(raw?: string): string {
  const value = (raw || process.env.RESEND_FROM_EMAIL || "").trim();
  if (!value) return `${EMAIL_SENDER_NAME} <onboarding@resend.dev>`;
  const match = value.match(/<([^>]+)>/);
  const email = match ? match[1].trim() : value;
  return `${EMAIL_SENDER_NAME} <${email}>`;
}

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL);
}

async function sendResendEmail(params: {
  to: string | string[];
  subject: string;
  html: string;
}): Promise<{ sent: boolean; reason?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = formatSenderFrom(process.env.RESEND_FROM_EMAIL);
  if (!apiKey || !process.env.RESEND_FROM_EMAIL) {
    console.info("[email:skipped - Resend not configured]", params.subject, params.to);
    return { sent: false, reason: "RESEND_API_KEY not configured" };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: Array.isArray(params.to) ? params.to : [params.to],
        subject: params.subject,
        html: params.html,
      }),
    });

    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      console.error("[email:error]", res.status, txt);
      return { sent: false, reason: `Resend HTTP ${res.status}` };
    }
    return { sent: true };
  } catch (err) {
    console.error("[email:exception]", err);
    return { sent: false, reason: "Email send error" };
  }
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function emailShell(params: {
  eyebrow: string;
  badge?: string;
  heading: string;
  subheading: string;
  bodyHtml: string;
  footerSiteUrl?: string;
}) {
  const siteUrl = (
    params.footerSiteUrl ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://sister-salon.vercel.app"
  ).replace(/\/$/, "");

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
  </head>
  <body style="margin:0;padding:0;background:#f5eaed;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#33151d;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#f5eaed;padding:28px 14px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background:#ffffff;border-radius:20px;overflow:hidden;border:1px solid #e5d2d6;">
            <!-- Header Banner -->
            <tr>
              <td style="background:#521c29;padding:30px 32px 28px;text-align:center;">
                <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center" style="margin:0 auto 14px;">
                  <tr>
                    <td style="background:#fcf8f3;border-radius:14px;padding:8px 16px;">
                      <img src="${siteUrl}/images/salon-sisters-logo-cropped.png" alt="The Salon Sisters" width="140" style="display:block;max-width:140px;height:auto;border:0;" />
                    </td>
                  </tr>
                </table>
                ${
                  params.badge
                    ? `<p style="margin:8px 0 0;"><span style="display:inline-block;background:#fcf8f3;color:#521c29;font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;padding:5px 14px;border-radius:999px;">${escapeHtml(params.badge)}</span></p>`
                    : ""
                }
                <h1 style="margin:14px 0 8px;font-family:Georgia,'Times New Roman',serif;font-size:28px;line-height:1.18;font-weight:700;color:#ffffff;">
                  ${escapeHtml(params.heading)}
                </h1>
                <p style="margin:0;font-size:14px;line-height:1.5;color:#f5eaed;">
                  ${params.subheading}
                </p>
              </td>
            </tr>

            <!-- Main Content -->
            <tr>
              <td style="padding:30px 32px;">
                <p style="margin:0 0 18px;font-size:11px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#6b2737;">
                  ${escapeHtml(params.eyebrow)}
                </p>
                ${params.bodyHtml}
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background:#fcf8f3;border-top:1px solid #e5d2d6;padding:22px 32px;text-align:center;font-size:12px;line-height:1.6;color:#6e4a53;">
                <p style="margin:0;font-weight:700;color:#33151d;">The Salon Sisters NG</p>
                <p style="margin:4px 0 0;">No 1 Ayigoro, Lekki, Lagos · WhatsApp: <a href="https://wa.me/2349164341090" style="color:#6b2737;text-decoration:underline;">09164341090</a></p>
                <p style="margin:8px 0 0;">
                  <a href="${siteUrl}/booking-policy" style="color:#6b2737;text-decoration:none;margin:0 8px;">Booking Policy</a>
                  ·
                  <a href="https://www.instagram.com/thesalonsisters.ng/" style="color:#6b2737;text-decoration:none;margin:0 8px;">@thesalonsisters.ng</a>
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export async function sendBookingConfirmationEmail(params: {
  to: string;
  customerName: string;
  reference: string;
  services: string[];
  staffName: string;
  startAtIso: string;
  durationMinutes: number;
  totalKobo: number;
  amountPaidKobo: number;
  address: string;
  manageUrl: string;
}) {
  const balanceKobo = Math.max(0, params.totalKobo - params.amountPaidKobo);
  const firstName = params.customerName.split(" ")[0] || "there";
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${params.address}, Lagos`
  )}`;
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://sister-salon.vercel.app"
  ).replace(/\/$/, "");

  const bodyHtml = `
    <p style="margin:0 0 20px;font-size:15px;line-height:1.55;color:#33151d;">
      Hi ${escapeHtml(firstName)}, your chair is reserved. Keep this email handy when you arrive.
    </p>

    <!-- Date / Time / Stylist Highlight Grid -->
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#fcf8f3;border:1px solid #e5d2d6;border-radius:14px;margin:0 0 20px;">
      <tr>
        <td width="34%" style="padding:16px 14px;border-right:1px solid #e5d2d6;vertical-align:top;">
          <p style="margin:0;font-size:10px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#6b2737;">Date</p>
          <p style="margin:6px 0 0;font-size:13px;font-weight:700;color:#33151d;">${escapeHtml(formatLagosDate(params.startAtIso))}</p>
        </td>
        <td width="33%" style="padding:16px 14px;border-right:1px solid #e5d2d6;vertical-align:top;">
          <p style="margin:0;font-size:10px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#6b2737;">Time</p>
          <p style="margin:6px 0 0;font-size:13px;font-weight:700;color:#33151d;">${escapeHtml(formatLagosTime(params.startAtIso))}</p>
          <p style="margin:2px 0 0;font-size:11px;color:#6e4a53;">${escapeHtml(formatDuration(params.durationMinutes))}</p>
        </td>
        <td width="33%" style="padding:16px 14px;vertical-align:top;">
          <p style="margin:0;font-size:10px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#6b2737;">Stylist</p>
          <p style="margin:6px 0 0;font-size:13px;font-weight:700;color:#33151d;">${escapeHtml(params.staffName)}</p>
        </td>
      </tr>
    </table>

    <!-- Receipt Table -->
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-top:1px solid #e5d2d6;border-bottom:1px solid #e5d2d6;font-size:14px;">
      <tr>
        <td style="padding:12px 0;color:#6e4a53;border-bottom:1px dashed #e5d2d6;">Services</td>
        <td align="right" style="padding:12px 0;font-weight:600;color:#33151d;border-bottom:1px dashed #e5d2d6;">${escapeHtml(params.services.join(", "))}</td>
      </tr>
      <tr>
        <td style="padding:12px 0;color:#6e4a53;border-bottom:1px dashed #e5d2d6;">Location</td>
        <td align="right" style="padding:12px 0;border-bottom:1px dashed #e5d2d6;">
          <a href="${mapsUrl}" style="color:#6b2737;font-weight:600;text-decoration:underline;">${escapeHtml(params.address)}</a>
        </td>
      </tr>
      ${
        params.totalKobo > 0
          ? `
          <tr>
            <td style="padding:12px 0;color:#6e4a53;border-bottom:1px dashed #e5d2d6;">Total</td>
            <td align="right" style="padding:12px 0;font-weight:600;color:#33151d;border-bottom:1px dashed #e5d2d6;">${formatNaira(params.totalKobo)}</td>
          </tr>
          <tr>
            <td style="padding:12px 0;color:#6e4a53;border-bottom:1px dashed #e5d2d6;">Paid online</td>
            <td align="right" style="padding:12px 0;font-weight:600;color:#33151d;border-bottom:1px dashed #e5d2d6;">${formatNaira(params.amountPaidKobo)}</td>
          </tr>
          <tr>
            <td style="padding:12px 0;font-weight:700;color:#33151d;">Balance due at salon</td>
            <td align="right" style="padding:12px 0;font-weight:700;color:#6b2737;">${formatNaira(balanceKobo)}</td>
          </tr>`
          : `
          <tr>
            <td style="padding:12px 0;font-weight:700;color:#33151d;">Price</td>
            <td align="right" style="padding:12px 0;font-weight:600;color:#6b2737;">Confirmed at salon</td>
          </tr>`
      }
    </table>

    <!-- Buttons -->
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:26px 0 0;">
      <tr>
        <td align="center">
          <a href="${params.manageUrl}" style="display:inline-block;background:#6b2737;color:#ffffff;text-decoration:none;padding:14px 28px;border-radius:999px;font-size:14px;font-weight:700;margin:0 6px 10px;">
            View appointment pass
          </a>
          <a href="${mapsUrl}" style="display:inline-block;background:#fcf8f3;color:#33151d;border:1px solid #e5d2d6;text-decoration:none;padding:13px 24px;border-radius:999px;font-size:14px;font-weight:600;margin:0 6px 10px;">
            Get directions
          </a>
        </td>
      </tr>
    </table>

    <!-- Before you arrive note -->
    <div style="margin:22px 0 0;background:#fcf8f3;border-radius:14px;padding:16px 18px;border:1px solid #e5d2d6;">
      <p style="margin:0 0 8px;font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#6b2737;">Before you arrive</p>
      <ul style="margin:0;padding-left:18px;font-size:12px;line-height:1.65;color:#6e4a53;">
        <li>Please arrive on time (more than 15 mins late may be shortened or rescheduled).</li>
        <li>Hair needing customization must be dropped off at least 72 hours ahead.</li>
        <li>Rescheduling requires at least 48 hours&rsquo; notice. Read our <a href="${siteUrl}/booking-policy" style="color:#6b2737;text-decoration:underline;">Booking Policy</a>.</li>
      </ul>
    </div>
  `;

  return sendResendEmail({
    to: params.to,
    subject: `Booking confirmed (${params.reference}) — The Salon Sisters NG`,
    html: emailShell({
      eyebrow: "Appointment Summary",
      badge: `Ref: ${params.reference}`,
      heading: "Your appointment is confirmed",
      subheading: "Hair. Café. Community. — Lekki, Lagos",
      bodyHtml,
    }),
  });
}

export async function sendBookingReminderEmail(params: {
  to: string;
  customerName: string;
  reference: string;
  hoursUntil: number;
  startAtIso: string;
  address: string;
  manageUrl: string;
}) {
  const firstName = params.customerName.split(" ")[0] || "there";
  const bodyHtml = `
    <p style="margin:0 0 18px;font-size:15px;line-height:1.55;color:#33151d;">
      Hi ${escapeHtml(firstName)}, just a friendly reminder that your appointment is coming up in <strong>${params.hoursUntil} hours</strong>.
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#fcf8f3;border:1px solid #e5d2d6;border-radius:14px;padding:16px;font-size:14px;line-height:1.7;">
      <tr><td style="padding:14px 18px;">
        <div><strong>Date:</strong> ${escapeHtml(formatLagosDate(params.startAtIso))}</div>
        <div><strong>Time:</strong> ${escapeHtml(formatLagosTime(params.startAtIso))} (Lagos time)</div>
        <div><strong>Location:</strong> ${escapeHtml(params.address)}</div>
      </td></tr>
    </table>
    <p style="margin:24px 0 0;text-align:center;">
      <a href="${params.manageUrl}" style="display:inline-block;background:#6b2737;color:#ffffff;text-decoration:none;padding:13px 26px;border-radius:999px;font-size:14px;font-weight:700;">View appointment pass</a>
    </p>
  `;

  return sendResendEmail({
    to: params.to,
    subject: `Reminder: Your appointment in ${params.hoursUntil} hours (${params.reference})`,
    html: emailShell({
      eyebrow: "Appointment Reminder",
      badge: `Ref: ${params.reference}`,
      heading: `See you in ${params.hoursUntil} hours`,
      subheading: "We can't wait to welcome you.",
      bodyHtml,
    }),
  });
}

export async function sendOrderConfirmationEmail(params: {
  to: string;
  customerName: string;
  reference: string;
  totalKobo: number;
  fulfilment: "pickup" | "delivery";
  address: string;
}) {
  const firstName = params.customerName.split(" ")[0] || "there";
  const bodyHtml = `
    <p style="margin:0 0 18px;font-size:15px;line-height:1.55;color:#33151d;">
      Hi ${escapeHtml(firstName)}, thank you for shopping with The Salon Sisters NG. Your order has been confirmed.
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-top:1px solid #e5d2d6;border-bottom:1px solid #e5d2d6;font-size:14px;">
      <tr>
        <td style="padding:12px 0;color:#6e4a53;border-bottom:1px dashed #e5d2d6;">Order Total</td>
        <td align="right" style="padding:12px 0;font-weight:700;color:#6b2737;border-bottom:1px dashed #e5d2d6;">${formatNaira(params.totalKobo)}</td>
      </tr>
      <tr>
        <td style="padding:12px 0;color:#6e4a53;">Fulfilment</td>
        <td align="right" style="padding:12px 0;font-weight:600;color:#33151d;">${params.fulfilment === "pickup" ? `Pickup at ${escapeHtml(params.address)}` : "Delivery"}</td>
      </tr>
    </table>
  `;

  return sendResendEmail({
    to: params.to,
    subject: `Order confirmed (${params.reference}) — The Salon Sisters NG`,
    html: emailShell({
      eyebrow: "Order Summary",
      badge: `Order: ${params.reference}`,
      heading: "Thank you for your order",
      subheading: "We'll be in touch on WhatsApp with updates.",
      bodyHtml,
    }),
  });
}

export async function sendContactAdminEmail(params: {
  name: string;
  contact: string;
  topic: string;
  message: string;
}) {
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) return { sent: false, reason: "ADMIN_EMAIL not set" };
  const bodyHtml = `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="font-size:14px;border-top:1px solid #e5d2d6;border-bottom:1px solid #e5d2d6;">
      <tr>
        <td style="padding:10px 0;color:#6e4a53;border-bottom:1px dashed #e5d2d6;">From</td>
        <td align="right" style="padding:10px 0;font-weight:600;color:#33151d;border-bottom:1px dashed #e5d2d6;">${escapeHtml(params.name)}</td>
      </tr>
      <tr>
        <td style="padding:10px 0;color:#6e4a53;border-bottom:1px dashed #e5d2d6;">Contact</td>
        <td align="right" style="padding:10px 0;font-weight:600;color:#33151d;border-bottom:1px dashed #e5d2d6;">${escapeHtml(params.contact)}</td>
      </tr>
      <tr>
        <td style="padding:10px 0;color:#6e4a53;">Topic</td>
        <td align="right" style="padding:10px 0;font-weight:600;color:#6b2737;">${escapeHtml(params.topic)}</td>
      </tr>
    </table>
    <div style="margin-top:18px;background:#fcf8f3;border:1px solid #e5d2d6;border-radius:12px;padding:16px;font-size:14px;line-height:1.6;white-space:pre-wrap;color:#33151d;">${escapeHtml(params.message)}</div>
  `;

  return sendResendEmail({
    to: adminEmail,
    subject: `New contact message: ${params.topic} — ${params.name}`,
    html: emailShell({
      eyebrow: "Website Inquiry",
      heading: "New contact message",
      subheading: `Sent by ${escapeHtml(params.name)}`,
      bodyHtml,
    }),
  });
}
