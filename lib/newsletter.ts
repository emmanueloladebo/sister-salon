export type NewsletterStyle =
  | "editorial"
  | "promo"
  | "cafe_story"
  | "announcement";

export type NewsletterCampaignRecord = {
  id: string;
  subject: string;
  preheader: string;
  body: string;
  cta_label: string;
  cta_url: string;
  style: NewsletterStyle;
  segment_id: string | null;
  segment_name: string | null;
  status: "draft" | "sent";
  recipient_count: number;
  resend_broadcast_id: string | null;
  sent_at: string | null;
  created_at: string;
  updated_at: string;
};

export const NEWSLETTER_STYLES: Array<{
  id: NewsletterStyle;
  label: string;
  description: string;
  badge: string;
}> = [
  {
    id: "editorial",
    label: "Warm Editorial",
    description: "Clean note with a burgundy header bar and calm layout.",
    badge: "From the salon",
  },
  {
    id: "promo",
    label: "Promo / Offer",
    description: "Bold burgundy hero banner built for specials and discounts.",
    badge: "Special offer",
  },
  {
    id: "cafe_story",
    label: "TSS Café Update",
    description: "Relaxed sit-out lounge vibe for menu news and weekend vibes.",
    badge: "TSS Café",
  },
  {
    id: "announcement",
    label: "Quick Announcement",
    description: "Short, direct update for opening hours or booking reminders.",
    badge: "Important update",
  },
];

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export const NEWSLETTER_FONTS = [
  { id: "montserrat", label: "Montserrat", family: "'Montserrat',Arial,sans-serif" },
  { id: "open_sans", label: "Open Sans", family: "'Open Sans',Arial,sans-serif" },
  { id: "inter", label: "Inter", family: "'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif" },
  { id: "lato", label: "Lato", family: "'Lato',Arial,sans-serif" },
  { id: "playfair", label: "Playfair Display", family: "'Playfair Display',Georgia,serif" },
  { id: "lora", label: "Lora", family: "'Lora',Georgia,serif" },
  { id: "georgia", label: "Georgia", family: "Georgia,'Times New Roman',serif" },
  { id: "sans", label: "Sans-serif", family: "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif" },
  { id: "serif", label: "Serif", family: "Georgia,'Times New Roman',serif" },
  { id: "mono", label: "Mono", family: "'Courier New',Courier,monospace" },
] as const;

const FONT_FAMILY_MAP: Record<string, string> = Object.fromEntries(
  NEWSLETTER_FONTS.map((f) => [f.id, f.family])
);

function formatInline(text: string): string {
  let out = escapeHtml(text);
  // Color: {color:#hex}text{/color}
  out = out.replace(
    /\{color:(#[0-9a-fA-F]{3,8})\}([\s\S]*?)\{\/color\}/g,
    `<span style="color:$1;">$2</span>`
  );
  // Font: {font:id}text{/font}
  out = out.replace(
    /\{font:([a-z0-9_]+)\}([\s\S]*?)\{\/font\}/gi,
    (_m, font: string, inner: string) => {
      const family =
        FONT_FAMILY_MAP[font.toLowerCase()] || FONT_FAMILY_MAP.sans;
      return `<span style="font-family:${family};">${inner}</span>`;
    }
  );
  // Links: [label](url)
  out = out.replace(
    /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,
    `<a href="$2" target="_blank" style="color:#6b2737;text-decoration:underline;font-weight:600;">$1</a>`
  );
  // Bold: **text**
  out = out.replace(
    /\*\*([^*]+)\*\*/g,
    `<strong style="font-weight:700;color:#33151d;">$1</strong>`
  );
  // Italic: *text*
  out = out.replace(/\*([^*]+)\*/g, `<em style="font-style:italic;">$1</em>`);
  return out;
}

function bodyToParagraphs(body: string): string {
  const blocks = body
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return blocks
    .map((block) => {
      // Standalone image: ![alt](url)
      const imgMatch = block.match(/^!\[([^\]]*)\]\((https?:\/\/[^)\s]+|\/[^)\s]+)\)$/);
      if (imgMatch) {
        const alt = escapeHtml(imgMatch[1] || "The Salon Sisters");
        const src = escapeHtml(imgMatch[2]);
        return `<p style="margin:0 0 18px;"><img src="${src}" alt="${alt}" style="display:block;width:100%;max-width:524px;height:auto;border-radius:14px;border:1px solid #e5d2d6;" /></p>`;
      }

      // Main heading: ## Heading
      if (block.startsWith("## ")) {
        return `<h2 style="margin:22px 0 10px;font-size:21px;line-height:1.3;font-weight:700;color:#33151d;">${formatInline(
          block.slice(3).trim()
        )}</h2>`;
      }

      // Subheading: ### Subheading
      if (block.startsWith("### ")) {
        return `<h3 style="margin:18px 0 8px;font-size:17px;line-height:1.35;font-weight:700;color:#6b2737;">${formatInline(
          block.slice(4).trim()
        )}</h3>`;
      }

      // Bullet list: lines starting with "- " or "* "
      const lines = block.split("\n").map((l) => l.trim());
      if (lines.every((l) => l.startsWith("- ") || l.startsWith("* "))) {
        const items = lines
          .map(
            (l) =>
              `<li style="margin:0 0 6px;font-size:15px;line-height:1.6;color:#33151d;">${formatInline(
                l.slice(2).trim()
              )}</li>`
          )
          .join("");
        return `<ul style="margin:0 0 16px;padding-left:20px;">${items}</ul>`;
      }

      // Regular paragraph
      return `<p style="margin:0 0 16px;font-size:15px;line-height:1.65;color:#33151d;">${formatInline(
        block
      ).replace(/\n/g, "<br/>")}</p>`;
    })
    .join("");
}

export function renderNewsletterHtml(input: {
  subject: string;
  preheader?: string;
  body: string;
  ctaLabel?: string;
  ctaUrl?: string;
  style?: NewsletterStyle;
  siteUrl?: string;
}): string {
  // If the user pasted a full custom HTML/CSS template, send it directly
  const trimmedBody = (input.body || "").trim();
  if (/^<!doctype\s+html/i.test(trimmedBody) || /^<html[\s>]/i.test(trimmedBody)) {
    return trimmedBody;
  }

  const style = input.style || "editorial";
  const meta =
    NEWSLETTER_STYLES.find((s) => s.id === style) || NEWSLETTER_STYLES[0];
  const siteUrl = (
    input.siteUrl ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://sister-salon.vercel.app"
  ).replace(/\/$/, "");
  const preheader = escapeHtml(input.preheader || input.subject);
  const subject = escapeHtml(input.subject);
  const ctaLabel = escapeHtml(input.ctaLabel || "Book an appointment");
  const ctaUrl = escapeHtml(input.ctaUrl || `${siteUrl}/book`);
  const paragraphs = bodyToParagraphs(input.body);

  const isDarkHero = style === "promo" || style === "announcement";
  const heroBg = isDarkHero
    ? "#6b2737"
    : style === "cafe_story"
    ? "#f5eaed"
    : "#fcf8f3";
  const heroTitleColor = isDarkHero ? "#ffffff" : "#33151d";
  const heroEyebrowColor = isDarkHero ? "#f5eaed" : "#6b2737";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${subject}</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Lato:wght@400;700&family=Lora:wght@400;700&family=Montserrat:wght@400;600;700&family=Open+Sans:wght@400;600;700&family=Playfair+Display:wght@400;700&display=swap" rel="stylesheet" />
</head>
<body style="margin:0;padding:0;background-color:#fcf8f3;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#33151d;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${preheader}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#fcf8f3;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;background-color:#ffffff;border:1px solid #e5d2d6;border-radius:20px;overflow:hidden;">
          <tr>
            <td style="padding:28px 28px 24px;background-color:${heroBg};border-bottom:1px solid #e5d2d6;">
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 16px;">
                <tr>
                  <td style="background:#fcf8f3;border-radius:12px;padding:7px 14px;border:1px solid #e5d2d6;">
                    <img src="${siteUrl}/images/salon-sisters-logo-cropped.png" alt="The Salon Sisters" width="132" style="display:block;max-width:132px;height:auto;border:0;" />
                  </td>
                </tr>
              </table>
              <p style="margin:0 0 8px;font-size:11px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:${heroEyebrowColor};">
                ${escapeHtml(meta.badge)}
              </p>
              <h1 style="margin:0;font-size:26px;line-height:1.25;font-weight:700;color:${heroTitleColor};">
                ${subject}
              </h1>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 28px 24px;">
              ${paragraphs || `<p style="margin:0 0 16px;font-size:15px;line-height:1.65;color:#6e4a53;">Write your newsletter message to preview it here.</p>`}
              <table role="presentation" cellspacing="0" cellpadding="0" style="margin:24px 0 8px;">
                <tr>
                  <td style="border-radius:999px;background-color:#6b2737;">
                    <a href="${ctaUrl}" target="_blank" style="display:inline-block;padding:13px 26px;font-size:14px;font-weight:600;color:#ffffff;text-decoration:none;">
                      ${ctaLabel}
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:22px 28px;background-color:#fcf8f3;border-top:1px solid #e5d2d6;font-size:12px;line-height:1.6;color:#6e4a53;text-align:center;">
              <p style="margin:0 0 4px;font-weight:700;color:#33151d;">The Salon Sisters</p>
              <p style="margin:0 0 6px;">No 1 Ayigoro, Lekki, Lagos &middot; WhatsApp: <a href="https://wa.me/2349164341090" style="color:#6b2737;text-decoration:underline;">09164341090</a></p>
              <p style="margin:0 0 8px;">You are getting this email because you joined The Salon Sisters mailing list.</p>
              <p style="margin:0;">
                <a href="{{{RESEND_UNSUBSCRIBE_URL}}}" style="color:#6b2737;text-decoration:underline;font-weight:600;">Unsubscribe</a>
                &nbsp;&middot;&nbsp;
                <a href="${siteUrl}/booking-policy" style="color:#6b2737;text-decoration:none;">Booking Policy</a>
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
