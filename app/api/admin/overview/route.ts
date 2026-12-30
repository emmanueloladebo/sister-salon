import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { isBachsConfigured, isBachsSandbox } from "@/lib/bachs";
import { isEmailConfigured } from "@/lib/email";
import {
  expireStaleBookingHolds,
  getCafeMenu,
  getSettings,
  isSupabaseConfigured,
  listBookings,
  listContactMessages,
  listDiscountCodes,
  listExceptions,
  listOrders,
  listPayments,
  listProducts,
  listSchedules,
  listServices,
  listStaff,
  listSubscribers,
} from "@/lib/db";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await expireStaleBookingHolds();

  const [
    settings,
    services,
    staff,
    schedules,
    exceptions,
    bookings,
    products,
    orders,
    payments,
    cafe,
    subscribers,
    messages,
    discountCodes,
  ] = await Promise.all([
    getSettings(),
    listServices(false),
    listStaff(false),
    listSchedules(),
    listExceptions(),
    listBookings(true),
    listProducts(false),
    listOrders(true),
    listPayments(),
    getCafeMenu(false),
    listSubscribers(),
    listContactMessages(),
    listDiscountCodes(),
  ]);

  return NextResponse.json({
    session,
    integrations: {
      supabase: isSupabaseConfigured(),
      bachs: isBachsConfigured(),
      bachsSandbox: isBachsSandbox(),
      resend: isEmailConfigured(),
    },
    settings,
    services,
    staff,
    schedules,
    exceptions,
    bookings,
    products,
    orders,
    payments,
    cafe,
    subscribers,
    messages,
    discountCodes,
  });
}
