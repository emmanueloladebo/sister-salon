import type { Metadata } from "next";
import { getAdminSession } from "@/lib/auth";
import AdminDashboard from "@/components/AdminDashboard";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getAdminSession();
  return <AdminDashboard initialAuthed={Boolean(session)} />;
}
