import BookingConfirmationClient from "@/components/BookingConfirmationClient";

export const dynamic = "force-dynamic";

export default async function BookingConfirmationPage({
  params,
  searchParams,
}: {
  params: Promise<{ ref: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { ref } = await params;
  const { token } = await searchParams;
  return <BookingConfirmationClient reference={ref} token={token} />;
}
