import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB
const BUCKET = "media";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/heic": "heic",
  "image/heif": "heif",
};

const ALLOWED_EXTS = new Set(["jpg", "jpeg", "png", "webp", "gif", "heic", "heif"]);

const EXT_TO_MIME: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  heic: "image/heic",
  heif: "image/heif",
};

function getSupabaseHeaders(contentType: string): HeadersInit {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  const headers: Record<string, string> = {
    apikey: key,
    "Content-Type": contentType,
  };
  // New sb_secret_ keys are NOT JWTs and fail if sent in Authorization Bearer
  if (!key.startsWith("sb_secret_")) {
    headers.Authorization = `Bearer ${key}`;
  }
  return headers;
}

export async function POST(req: NextRequest) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) {
    return NextResponse.json(
      { error: "Supabase storage is not configured on this server." },
      { status: 500 }
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const rawFolder = String(formData.get("folder") || "uploads");
    const folder = rawFolder.replace(/[^a-z0-9-_]/gi, "").toLowerCase() || "uploads";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Please choose an image file." }, { status: 400 });
    }

    if (file.size === 0) {
      return NextResponse.json({ error: "That file appears to be empty." }, { status: 400 });
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Image is too large. Please upload a photo under 10 MB." },
        { status: 400 }
      );
    }

    const fileExt = (file.name.split(".").pop() || "").toLowerCase();
    const normalizedType = (file.type || "").toLowerCase();

    let ext = ALLOWED_TYPES[normalizedType];
    let contentType = normalizedType;

    // Some browsers leave MIME type blank for iPhone HEIC/HEIF photos — fall back to extension
    if (!ext && ALLOWED_EXTS.has(fileExt)) {
      ext = fileExt === "jpeg" ? "jpg" : fileExt;
      contentType = EXT_TO_MIME[fileExt] || "image/jpeg";
    }

    if (!ext) {
      return NextResponse.json(
        {
          error:
            "Unsupported file type. Use JPG, PNG, WebP, GIF, or iPhone HEIC/HEIF.",
        },
        { status: 400 }
      );
    }

    const objectPath = `${folder}/${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${ext}`;
    const bytes = await file.arrayBuffer();

    const uploadRes = await fetch(
      `${supabaseUrl}/storage/v1/object/${BUCKET}/${objectPath}`,
      {
        method: "POST",
        headers: getSupabaseHeaders(contentType),
        body: bytes,
      }
    );

    if (!uploadRes.ok) {
      const errText = await uploadRes.text().catch(() => "");
      console.error("Supabase storage upload failed:", uploadRes.status, errText);
      return NextResponse.json(
        {
          error:
            uploadRes.status === 404
              ? "Storage bucket 'media' not found. Run supabase/storage.sql in Supabase first."
              : "Upload failed. Please try another photo.",
        },
        { status: 500 }
      );
    }

    const publicUrl = `${supabaseUrl}/storage/v1/object/public/${BUCKET}/${objectPath}`;
    return NextResponse.json({ url: publicUrl });
  } catch (err) {
    console.error("Image upload error:", err);
    return NextResponse.json({ error: "Could not upload image." }, { status: 500 });
  }
}
