import crypto from "crypto";

export function isBachsConfigured(): boolean {
  return Boolean(process.env.BACHS_SECRET_KEY && process.env.BACHS_SECRET_KEY.trim().length > 0);
}

export function isBachsSandbox(): boolean {
  return Boolean(process.env.BACHS_SECRET_KEY?.startsWith("sk_sandbox_"));
}

type CheckoutLineItem = {
  name: string;
  quantity: number;
  unit_amount: number; // kobo integer
  currency: "NGN";
};

export type CreateBachsCheckoutInput = {
  reference: string;
  kind: "booking" | "order";
  amountKobo: number;
  description: string;
  customerEmail?: string | null;
  customerName: string;
  successUrl: string;
  cancelUrl?: string;
  items?: CheckoutLineItem[];
};

export type CreateBachsCheckoutResult = {
  checkoutId: string;
  checkoutUrl: string;
};

/**
 * Create a hosted checkout session via Bachs API (POST /v1/checkout-sessions).
 * Never handles card details on this site — always redirects to Bachs checkout_url.
 */
export async function createBachsCheckoutSession(
  input: CreateBachsCheckoutInput
): Promise<CreateBachsCheckoutResult> {
  const apiKey = process.env.BACHS_SECRET_KEY;
  if (!apiKey) {
    throw new Error("Bachs payment gateway is not configured yet.");
  }

  const baseUrl = (process.env.BACHS_API_BASE_URL || "https://api.bachs.io").replace(/\/$/, "");

  const body: Record<string, unknown> = {
    pricing: {
      currency: "NGN",
      amount: input.amountKobo,
      description: input.description,
    },
    customer: {
      name: input.customerName,
      ...(input.customerEmail ? { email: input.customerEmail } : {}),
    },
    success_url: input.successUrl,
    ...(input.cancelUrl ? { cancel_url: input.cancelUrl } : {}),
    metadata: {
      reference: input.reference,
      kind: input.kind,
      amount_kobo: String(input.amountKobo),
    },
  };

  const res = await fetch(`${baseUrl}/v1/checkout-sessions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;

  if (!res.ok) {
    const errMsg =
      typeof data.message === "string"
        ? data.message
        : `Bachs checkout failed with status ${res.status}`;
    throw new Error(errMsg);
  }

  const checkoutId = String(data.id || data.checkout_session_id || "");
  const checkoutUrl = String(data.checkout_url || data.url || "");

  if (!checkoutUrl) {
    throw new Error("Bachs response did not include a checkout_url.");
  }

  return { checkoutId, checkoutUrl };
}

/**
 * Verify Bachs webhook signature: HMAC-SHA256 of `${timestamp}.${rawBody}`.
 * Rejects stale timestamps (> 5 minutes) and mismatched signatures using timingSafeEqual.
 */
export function verifyBachsWebhookSignature(params: {
  rawBody: string;
  timestamp: string | null;
  signature: string | null;
}): { valid: boolean; reason?: string } {
  const secret = process.env.BACHS_WEBHOOK_SECRET;
  if (!secret) {
    return { valid: false, reason: "BACHS_WEBHOOK_SECRET is not configured" };
  }
  if (!params.timestamp || !params.signature) {
    return { valid: false, reason: "Missing X-Bachs-Timestamp or X-Bachs-Signature header" };
  }

  const tsNum = Number(params.timestamp);
  if (!Number.isFinite(tsNum)) {
    return { valid: false, reason: "Invalid timestamp" };
  }

  // Support seconds or milliseconds timestamp
  const tsSeconds = tsNum > 1e12 ? Math.floor(tsNum / 1000) : Math.floor(tsNum);
  const nowSeconds = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSeconds - tsSeconds) > 300) {
    return { valid: false, reason: "Stale webhook timestamp" };
  }

  const signedPayload = `${params.timestamp}.${params.rawBody}`;
  const expectedHex = crypto
    .createHmac("sha256", secret)
    .update(signedPayload, "utf8")
    .digest("hex");

  const provided = params.signature.replace(/^sha256=/i, "").trim();
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expectedHex, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { valid: false, reason: "Invalid webhook signature" };
  }

  return { valid: true };
}
