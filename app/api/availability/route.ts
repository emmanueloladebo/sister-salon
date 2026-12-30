import { NextRequest, NextResponse } from "next/server";
import {
  expireStaleBookingHolds,
  getSettings,
  listBookings,
  listExceptions,
  listSchedules,
  listServices,
  listStaff,
} from "@/lib/db";
import {
  calculateBookingPricing,
  getAvailableSlotsForDate,
  getQualifiedStaff,
} from "@/lib/availability";
import { toLagosDateString } from "@/lib/format";

export async function GET(req: NextRequest) {
  try {
    await expireStaleBookingHolds();

    const { searchParams } = new URL(req.url);
    const serviceIdsRaw = searchParams.get("serviceIds") || "";
    const peopleRaw = searchParams.get("people") || "";
    const staffId = searchParams.get("staffId") || "any";
    const dateStr = searchParams.get("date") || toLagosDateString();
    const excludeBookingId = searchParams.get("excludeBookingId") || undefined;

    const serviceIds = serviceIdsRaw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const peopleByServiceId: Record<string, number> = {};
    if (peopleRaw) {
      try {
        Object.assign(peopleByServiceId, JSON.parse(peopleRaw));
      } catch {
        // Ignore malformed json
      }
    }

    const [settings, services, staff, schedules, exceptions, bookings] =
      await Promise.all([
        getSettings(),
        listServices(true),
        listStaff(true),
        listSchedules(),
        listExceptions(),
        listBookings(false),
      ]);

    if (serviceIds.length === 0) {
      return NextResponse.json({ slots: [], qualifiedStaff: [], pricing: null });
    }

    const selectedServices = services.filter((s) => serviceIds.includes(s.id));
    if (selectedServices.length === 0) {
      return NextResponse.json({ error: "Selected services not found." }, { status: 404 });
    }

    const qualifiedStaff = getQualifiedStaff(staff, serviceIds);
    const pricing = calculateBookingPricing(
      selectedServices,
      settings,
      peopleByServiceId
    );
    const slots = getAvailableSlotsForDate({
      dateStr,
      serviceIds,
      peopleByServiceId,
      staffId,
      services,
      staff,
      schedules,
      exceptions,
      bookings,
      settings,
      excludeBookingId,
    });

    return NextResponse.json({
      date: dateStr,
      slots,
      qualifiedStaff: qualifiedStaff.map((s) => ({
        id: s.id,
        slug: s.slug,
        name: s.name,
        role: s.role,
        photo_url: s.photo_url,
      })),
      pricing,
    });
  } catch (err) {
    console.error("[api/availability]", err);
    return NextResponse.json(
      { error: "Could not load availability right now." },
      { status: 500 }
    );
  }
}
