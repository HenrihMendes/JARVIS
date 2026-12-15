import "server-only";
import { getSettings } from "@/lib/settings";
import { whatsappLink } from "@/lib/br";
import { paymentsConfigured } from "@/lib/env";
import type { CheckoutOptions } from "@/components/cart/cart-actions";

/** Como a cliente pode fechar a compra: pedido pelo WhatsApp e/ou pagamento no site. */
export async function getCheckoutOptions(): Promise<CheckoutOptions> {
  const settings = await getSettings();
  return { whatsapp: whatsappLink(settings.store.whatsapp), payments: paymentsConfigured };
}
