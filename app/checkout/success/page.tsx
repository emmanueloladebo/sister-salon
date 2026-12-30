import CheckoutSuccessClient from "@/components/CheckoutSuccessClient";

export const dynamic = "force-dynamic";

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const { ref } = await searchParams;
  return <CheckoutSuccessClient reference={ref || ""} />;
}
