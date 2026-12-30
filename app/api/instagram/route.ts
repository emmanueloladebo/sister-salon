import { NextResponse } from "next/server";
import {
  getInstagramPosts,
  isInstagramRapidApiConfigured,
} from "@/lib/instagram";

export async function GET() {
  const configured = isInstagramRapidApiConfigured();
  const username = process.env.INSTAGRAM_USERNAME || "thesalonsisters.ng";
  const posts = configured ? await getInstagramPosts(6) : [];
  return NextResponse.json({ configured, username, posts });
}
