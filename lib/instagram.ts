export type InstagramPost = {
  id: string;
  imageUrl: string;
  permalink: string;
  caption: string;
  timestamp?: string;
};

type AnyRecord = Record<string, unknown>;

function pickString(obj: AnyRecord, keys: string[]): string {
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === "string" && val.trim()) return val.trim();
  }
  return "";
}

function normalizePost(raw: unknown): InstagramPost | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as AnyRecord;
  const node = (obj.node && typeof obj.node === "object"
    ? obj.node
    : obj) as AnyRecord;

  const id =
    pickString(node, ["id", "pk", "code", "shortcode"]) ||
    String(node.id ?? "");
  const code = pickString(node, ["code", "shortcode"]);
  const permalink =
    pickString(node, ["permalink", "url", "link", "post_url"]) ||
    (code ? `https://www.instagram.com/p/${code}/` : "");

  let imageUrl = pickString(node, [
    "display_url",
    "thumbnail_url",
    "thumbnail_src",
    "image_url",
    "media_url",
  ]);

  if (!imageUrl && node.image_versions2 && typeof node.image_versions2 === "object") {
    const candidates = (node.image_versions2 as AnyRecord).candidates;
    if (Array.isArray(candidates) && candidates[0] && typeof candidates[0] === "object") {
      imageUrl = pickString(candidates[0] as AnyRecord, ["url"]);
    }
  }

  let caption = "";
  if (typeof node.caption === "string") {
    caption = node.caption;
  } else if (node.caption && typeof node.caption === "object") {
    caption = pickString(node.caption as AnyRecord, ["text"]);
  } else if (
    node.edge_media_to_caption &&
    typeof node.edge_media_to_caption === "object"
  ) {
    const edges = (node.edge_media_to_caption as AnyRecord).edges;
    if (Array.isArray(edges) && edges[0] && typeof edges[0] === "object") {
      const capNode = (edges[0] as AnyRecord).node;
      if (capNode && typeof capNode === "object") {
        caption = pickString(capNode as AnyRecord, ["text"]);
      }
    }
  }

  if (!imageUrl || !permalink) return null;

  return {
    id: id || permalink,
    imageUrl,
    permalink,
    caption: caption.slice(0, 140),
    timestamp:
      typeof node.taken_at === "number"
        ? new Date(node.taken_at * 1000).toISOString()
        : pickString(node, ["timestamp", "created_at"]) || undefined,
  };
}

function extractItemsArray(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== "object") return [];
  const p = payload as AnyRecord;

  for (const key of ["data", "items", "posts", "edges", "result", "response"]) {
    const val = p[key];
    if (Array.isArray(val)) return val;
    if (val && typeof val === "object") {
      const nested = extractItemsArray(val);
      if (nested.length > 0) return nested;
    }
  }
  return [];
}

export function isInstagramRapidApiConfigured(): boolean {
  return Boolean(
    process.env.RAPIDAPI_KEY &&
      process.env.RAPIDAPI_HOST &&
      process.env.RAPIDAPI_INSTAGRAM_URL
  );
}

export async function getInstagramPosts(limit = 6): Promise<InstagramPost[]> {
  const apiKey = (process.env.RAPIDAPI_KEY || "").trim();
  const apiHost = (process.env.RAPIDAPI_HOST || "").trim();
  const endpoint = (process.env.RAPIDAPI_INSTAGRAM_URL || "").trim();
  const username = (process.env.INSTAGRAM_USERNAME || "thesalonsisters.ng").trim();

  if (!apiKey || !apiHost || !endpoint) {
    return [];
  }

  const baseEndpoint = endpoint
    .replace("{username}", encodeURIComponent(username))
    .split("?")[0];

  try {
    const formData = new FormData();
    formData.append("username_or_url", username);
    formData.append("amount", String(limit));
    formData.append("pagination_token", "");

    const res = await fetch(baseEndpoint, {
      method: "POST",
      headers: {
        accept: "application/json",
        "x-rapidapi-key": apiKey,
        "x-rapidapi-host": apiHost,
      },
      body: formData,
      // Cache for 12 hours to stay well within RapidAPI free-tier limits
      next: { revalidate: 43200 },
    });

    if (!res.ok) {
      console.error("[instagram:rapidapi]", res.status, await res.text().catch(() => ""));
      return [];
    }

    const json = (await res.json()) as unknown;
    const rawItems = extractItemsArray(json);
    const posts: InstagramPost[] = [];
    for (const item of rawItems) {
      const normalized = normalizePost(item);
      if (normalized) posts.push(normalized);
      if (posts.length >= limit) break;
    }
    return posts;
  } catch (err) {
    console.error("[instagram:rapidapi:exception]", err);
    return [];
  }
}
