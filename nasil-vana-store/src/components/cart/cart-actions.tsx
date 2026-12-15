"use client";

import Link from "next/link";
import type { CartSnapshot } from "@/lib/cart";
import { IconLock, IconWhatsapp } from "@/components/ui/icons";
import { formatBRL } from "@/lib/money";

export type CheckoutOptions = {
  /** Link base do WhatsApp da loja (https://wa.me/55...), ou null se não configurado */
  whatsapp: string | null;
  /** Pagamento online (Mercado Pago) ativo */
  payments: boolean;
};

/** Monta a mensagem do pedido para o WhatsApp da loja. */
export function whatsappOrderText(cart: CartSnapshot, origin: string): string {
  const items = cart.lines.map((l) => {
    const detail = [l.colorName, l.sizeLabel].filter(Boolean).join(" · ");
    return `• ${l.name}${detail ? ` (${detail})` : ""} – ${l.quantity} un. – ${formatBRL(l.lineTotalCents)}\n  ${origin}/produto/${l.slug}`;
  });
  const discount = cart.coupon?.ok ? cart.coupon.discountCents : 0;
  return [
    "Olá! Quero fazer este pedido pelo site:",
    "",
    ...items,
    "",
    discount > 0 ? `Cupom ${cart.couponCode}: − ${formatBRL(discount)}` : null,
    `Total: ${formatBRL(cart.subtotalCents - discount)}`,
    "",
    "Pode confirmar se tem disponível?",
  ]
    .filter((x) => x !== null)
    .join("\n");
}

/**
 * Botões para fechar a compra. O pedido pelo WhatsApp é o caminho principal (a loja confirma
 * disponibilidade antes); o pagamento no site aparece só quando o Mercado Pago estiver ativo.
 */
export function CheckoutButtons({ cart, options, onNavigate }: { cart: CartSnapshot; options: CheckoutOptions; onNavigate?: () => void }) {
  const send = () => {
    if (!options.whatsapp) return;
    const text = whatsappOrderText(cart, window.location.origin);
    window.open(`${options.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  };
  return (
    <div className="space-y-3">
      {options.whatsapp && (
        <button type="button" onClick={send} className="btn btn-primary w-full">
          <IconWhatsapp size={18} /> Fazer pedido pelo WhatsApp
        </button>
      )}
      {(options.payments || !options.whatsapp) && (
        <Link href="/checkout" onClick={onNavigate} className={`btn w-full ${options.whatsapp ? "btn-outline" : "btn-primary"}`}>
          <IconLock size={16} /> {options.whatsapp ? "Pagar pelo site" : "Finalizar compra"}
        </Link>
      )}
      {options.whatsapp && <p className="text-center text-[0.75rem] text-stone">A loja confirma a disponibilidade e combina pagamento e entrega com você.</p>}
    </div>
  );
}
