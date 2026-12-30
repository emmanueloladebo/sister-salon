import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import type { NewsletterStyle } from "@/lib/newsletter";

const GROQ_MODELS = [
  "openai/gpt-oss-120b",
  "openai/gpt-oss-20b",
  "qwen/qwen3.8-27b",
];

function extractJson(text: string): string {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) return fenced[1].trim();
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start !== -1 && end > start) return trimmed.slice(start, end + 1);
  return trimmed;
}

function cleanDashes(text?: string): string {
  return (text || "").replace(/\s*[—–]\s*/g, ", ").replace(/,\s*,/g, ",").trim();
}

export async function POST(req: NextRequest) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const groqKey = (process.env.GROQ_API_KEY || "").trim();
  if (!groqKey) {
    return NextResponse.json(
      {
        error:
          "GROQ_API_KEY is not set yet. Add your free Groq key to environment variables to use AI drafting.",
      },
      { status: 500 }
    );
  }

  try {
    const body = (await req.json()) as {
      concept?: string;
      style?: NewsletterStyle;
    };

    const concept = (body.concept || "").trim();
    if (!concept) {
      return NextResponse.json(
        { error: "Tell the AI what your newsletter is about first." },
        { status: 400 }
      );
    }

    const style = body.style || "editorial";
    const styleGuide: Record<NewsletterStyle, string> = {
      editorial: "Warm, relaxed note from the salon team.",
      promo: "Clear special offer with what they get and how to book.",
      cafe_story: "Friendly update about TSS Café sit-out lounge and good vibes.",
      announcement: "Short, direct update (hours, closures, or booking reminders).",
    };

    let lastStatus = 502;
    let lastError = "Groq could not draft the newsletter right now.";

    for (const model of GROQ_MODELS) {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${groqKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.7,
          response_format: { type: "json_object" },
          messages: [
            {
              role: "system",
              content:
                "You write email newsletters for The Salon Sisters NG, a hair salon and TSS Café sit-out lounge at No 1 Ayigoro, Lekki, Lagos. " +
                "Goal: Write a rich, lively, engaging newsletter (around 160 to 260 words) that actually feels like a real brand newsletter worth reading, not a tiny two-line email. " +
                "Tone: Warm, playful, confident, and relatable, like a stylish friend who runs the best salon spot in Lekki talking directly to her girls. Bring real personality and energy without sounding fake or salesy. " +
                "Structure to follow: " +
                "1) Subject line: 4 to 8 catchy, natural words that spark curiosity. No ALL CAPS, no clickbait, no exclamation spam. " +
                "2) Preheader: One punchy line that adds flavor instead of repeating the subject. " +
                "3) Hook / opener: Skip boring intros like 'I hope this email finds you well' or 'Dear valued client'. Open with a fun, relatable line people immediately nod at. " +
                "4) Middle: 4 to 6 short, lively paragraphs (2 to 3 sentences each) that build the story, paint the picture of the salon vibe (and TSS Café sit-out lounge when relevant), and give real value, tips, or reminders. " +
                "5) Close: A warm, memorable sign-off that naturally leads into the button, plus 'See you soon, The Salon Sisters team'. " +
                "Strict language rules: Plain everyday English only. Do NOT use big English or AI buzzwords (never use 'elevate', 'unleash', 'transformative', 'indulge', 'seamless', 'curated', 'crafted', 'radiant', 'pamper', 'luxury redefined', or 'exclusive experience'). " +
                "Strict punctuation rule: NEVER use em dashes (—) or en dashes (–). Use commas, periods, or short sentences instead. " +
                "Strict formatting rule: Never use sparkle emojis or excessive emojis. " +
                "Truthfulness: Never invent prices, discount codes, or dates unless the user gave them. " +
                "Return ONLY valid json with keys: subject (string), preheader (string), body (string, paragraphs separated by blank lines), cta_label (string, short 2-4 words like 'Book your chair' or 'Pick your slot'), cta_url (string, default https://sister-salon.vercel.app/book).",
            },
            {
              role: "user",
              content: `Style: ${style} (${styleGuide[style] || styleGuide.editorial})\n\nConcept / details from the salon owner:\n${concept}`,
            },
          ],
        }),
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => "");
        console.error(`Groq API error (${model}):`, res.status, errText);
        lastStatus = res.status;
        try {
          const parsedErr = JSON.parse(errText) as {
            error?: { message?: string; code?: string };
          };
          lastError = parsedErr.error?.message || lastError;
          // Retry with fallback model if this model is unavailable/decommissioned
          if (
            res.status === 404 ||
            parsedErr.error?.code === "model_not_found" ||
            parsedErr.error?.code === "model_decommissioned"
          ) {
            continue;
          }
        } catch {
          if (errText) lastError = errText.slice(0, 180);
        }
        return NextResponse.json(
          { error: `Groq error (${lastStatus}): ${lastError}` },
          { status: 502 }
        );
      }

      const payload = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const raw = payload.choices?.[0]?.message?.content || "{}";
      const parsed = JSON.parse(extractJson(raw)) as {
        subject?: string;
        preheader?: string;
        body?: string;
        cta_label?: string;
        cta_url?: string;
      };

      return NextResponse.json({
        subject: cleanDashes(parsed.subject),
        preheader: cleanDashes(parsed.preheader),
        body: cleanDashes(parsed.body),
        cta_label: cleanDashes(parsed.cta_label) || "Book an appointment",
        cta_url: parsed.cta_url || "https://sister-salon.vercel.app/book",
        model,
      });
    }

    return NextResponse.json(
      { error: `Groq error (${lastStatus}): ${lastError}` },
      { status: 502 }
    );
  } catch (err) {
    console.error("AI newsletter generate error:", err);
    return NextResponse.json(
      { error: "Could not generate newsletter draft." },
      { status: 500 }
    );
  }
}
