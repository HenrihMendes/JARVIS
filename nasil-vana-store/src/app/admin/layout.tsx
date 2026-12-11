import type { Metadata } from "next";
import { brand, waGreeting } from "@/brand";

export const metadata: Metadata = {
  title: { default: "Painel", template: `%s · Painel ${brand.shortName}` },
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-paper-2/50 text-ink">{children}</div>;
}
