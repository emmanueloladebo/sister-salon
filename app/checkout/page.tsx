import { getSettings } from "@/lib/db";
import CheckoutClient from "@/components/CheckoutClient";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const settings = await getSettings();
  return (
    <CheckoutClient
      deliveryEnabled={settings.deliveryEnabled}
      deliveryFeeKobo={settings.deliveryFeeKobo}
      address={settings.address}
    />
  );
}
