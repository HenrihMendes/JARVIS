/**
 * Vestido Estilo Camponesa (dez/2026): um produto em 10 cores, tamanho único (veste até o G), R$ 150.
 * Também cadastra os tamanhos que a loja confirmou: Conjunto Natal com Cinto (M) e Vestido Amarelo (P e M).
 */
import type { Crop } from "../crops";
import type { SeedProduct } from "../catalog";
import { and, eq } from "drizzle-orm";
import * as s from "../../src/db/schema";
import type { createDb } from "../../src/db/client";

type Db = ReturnType<typeof createDb>["db"];

const c = (out: string, src: string, left: number, top: number, right: number, bottom: number): Crop => ({
  out, src, left, top, width: right - left, height: bottom - top,
});

const CORES: [string, string][] = [
  ["verde", "Verde"],
  ["amarelo", "Amarelo"],
  ["azul", "Azul estampado"],
  ["azul-bebe", "Azul bebê"],
  ["branco-azul", "Branco e azul"],
  ["offwhite", "Off-white floral"],
  ["bege", "Bege"],
  ["marrom", "Marrom"],
  ["preto", "Preto listrado"],
  ["vermelho", "Vermelho listrado"],
];

export const CROPS: Crop[] = CORES.flatMap(([k]) => [
  c(`camponesa-${k}`, `poster-camponesa-${k}.jpg`, 0, 0, 520, 1448),
  c(`camponesa-${k}-costas`, `poster-camponesa-${k}.jpg`, 538, 462, 785, 955),
]);

export const COLORS: { name: string; hex?: string; swatch?: string }[] = [
  { name: "Verde", hex: "#5E9E44" },
  { name: "Azul bebê", hex: "#CFE0F3" },
  { name: "Off-white floral", swatch: "radial-gradient(circle at 35% 35%, #d9822b 0 20%, transparent 21%), radial-gradient(circle at 70% 70%, #d9822b 0 15%, transparent 16%), #f7f2ea" },
  { name: "Marrom", hex: "#5A2E22" },
  { name: "Preto listrado", swatch: "repeating-linear-gradient(90deg, #161616 0 5px, #f2f2f2 5px 6px)" },
  { name: "Vermelho listrado", swatch: "repeating-linear-gradient(90deg, #c4161c 0 5px, #f6e9e9 5px 6px)" },
];

export const PRODUCT: SeedProduct = {
  slug: "vestido-estilo-camponesa",
  name: "Vestido Estilo Camponesa",
  subtitle: "Midi de viscose · mangas bufantes · 10 cores",
  category: "vestidos",
  status: "active",
  price: 15000,
  featured: true,
  isNew: true,
  description:
    "Vestido midi estilo camponesa em viscose, com decote franzido e laço, mangas bufantes, cintura lastex e pequena fenda lateral. Confortável, leve e lindo para o dia a dia e as festas.",
  fitNotes: "Tamanho único: veste até o G.",
  variants: CORES.map(([, color]) => ({ color, size: "Único" })),
  images: CORES.flatMap(([k, color]) => [
    { crop: `camponesa-${k}`, color, alt: `Modelo vestindo vestido estilo camponesa ${color.toLowerCase()}`, focalY: 30 },
    { crop: `camponesa-${k}-costas`, color, alt: `Costas do vestido estilo camponesa ${color.toLowerCase()}`, focalY: 40 },
  ]),
  internalNotes: "Cadastrado com 1 unidade de cada cor. Se tiver mais, ajuste o estoque no painel.",
};

export const COLLECTION = {
  key: "camponesa-dez-2026",
  crops: CROPS,
  colors: COLORS,
  products: [PRODUCT],
  apply: async (db: Db) => {
    const size = async (label: string) => {
      let [z] = await db.select().from(s.sizes).where(eq(s.sizes.label, label));
      if (!z) [z] = await db.insert(s.sizes).values({ label, sortOrder: 50 }).returning();
      return z;
    };
    const M = await size("M");
    const P = await size("P");
    const NOTE = "Peça única de festas (pôster de dez/2026). Se vender pelo WhatsApp ou na loja, baixe o estoque.";

    const [cinto] = await db.select().from(s.products).where(eq(s.products.slug, "conjunto-natal-com-cinto-vermelho"));
    if (cinto) {
      await db.update(s.productVariants).set({ sizeId: M.id }).where(eq(s.productVariants.productId, cinto.id));
      await db.update(s.products).set({ fitNotes: "Peça única no tamanho M.", internalNotes: NOTE }).where(eq(s.products.id, cinto.id));
    }

    const [amarelo] = await db.select().from(s.products).where(eq(s.products.slug, "vestido-amarelo-frente-unica"));
    if (amarelo) {
      const vs = await db.select().from(s.productVariants).where(eq(s.productVariants.productId, amarelo.id));
      const base = vs[0];
      if (base) {
        await db.update(s.productVariants).set({ sizeId: M.id }).where(eq(s.productVariants.id, base.id));
        const [temP] = await db.select().from(s.productVariants)
          .where(and(eq(s.productVariants.productId, amarelo.id), eq(s.productVariants.sizeId, P.id)));
        if (!temP) {
          await db.insert(s.productVariants).values({
            productId: amarelo.id, colorId: base.colorId, sizeId: P.id, sku: `${base.sku}-P`, stock: 1,
          });
        }
      }
      await db.update(s.products).set({ fitNotes: "Tamanhos P e M.", internalNotes: NOTE }).where(eq(s.products.id, amarelo.id));
    }
  },
};
