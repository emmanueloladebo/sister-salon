import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  createException,
  deleteException,
  deleteStaff,
  replaceStaffSchedules,
  saveStaff,
} from "@/lib/db";
import { slugify } from "@/lib/format";

export async function POST(req: NextRequest) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await req.json()) as {
      action?: "save_staff" | "save_schedules" | "add_exception";
      id?: string;
      name?: string;
      role?: string;
      bio?: string;
      photo_url?: string | null;
      active?: boolean;
      sort_order?: number;
      service_ids?: string[];
      staff_id?: string | null;
      schedules?: Array<{
        weekday: number;
        start_time: string;
        end_time: string;
        break_start: string | null;
        break_end: string | null;
      }>;
      date?: string;
      type?: "closed" | "special_hours" | "blocked";
      start_time?: string | null;
      end_time?: string | null;
      reason?: string;
    };

    if (body.action === "save_schedules") {
      if (!body.staff_id) {
        return NextResponse.json({ error: "Missing staff_id" }, { status: 400 });
      }
      const saved = await replaceStaffSchedules(body.staff_id, body.schedules || []);
      return NextResponse.json({ schedules: saved });
    }

    if (body.action === "add_exception") {
      if (!body.date || !body.type) {
        return NextResponse.json({ error: "Date and type are required." }, { status: 400 });
      }
      const created = await createException({
        staff_id: body.staff_id || null,
        date: body.date,
        type: body.type,
        start_time: body.start_time || null,
        end_time: body.end_time || null,
        reason: (body.reason || "").trim(),
      });
      return NextResponse.json({ exception: created });
    }

    if (!body.name?.trim()) {
      return NextResponse.json({ error: "Staff name is required." }, { status: 400 });
    }
    const saved = await saveStaff({
      id: body.id,
      slug: slugify(body.name),
      name: body.name.trim(),
      role: (body.role || "Stylist").trim(),
      bio: (body.bio || "").trim(),
      photo_url: body.photo_url || null,
      active: body.active !== false,
      sort_order: Number(body.sort_order) || 0,
      service_ids: Array.isArray(body.service_ids) ? body.service_ids : [],
    });
    return NextResponse.json({ staff: saved });
  } catch (err) {
    console.error("[admin/staff]", err);
    return NextResponse.json({ error: "Could not save staff record." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const params = new URL(req.url).searchParams;
  const exceptionId = params.get("exceptionId");
  if (exceptionId) {
    await deleteException(exceptionId);
    return NextResponse.json({ ok: true });
  }
  const id = params.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await deleteStaff(id);
  return NextResponse.json({ ok: true });
}
