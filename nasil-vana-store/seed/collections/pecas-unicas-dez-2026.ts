/**
 * Peças únicas (dez/2026): a loja pediu para cadastrar "uma por uma", porque cada pôster
 * é uma peça só, num tamanho só (ela não repete grade). Cada pôster vira um produto com 1 un.
 * Vestido Estilo Indiano: o pôster não diz o tamanho → fica sem tamanho, com aviso para consultar.
 */
import type { Crop } from "../crops";
import type { SeedProduct } from "../catalog";
import { eq } from "drizzle-orm";
import * as s from "../../src/db/schema";
import type { createDb } from "../../src/db/client";

type Db = ReturnType<typeof createDb>["db"];

const c = (out: string, src: string, left: number, top: number, right: number, bottom: number): Crop => ({
  out, src, left, top, width: right - left, height: bottom - top,
});
const P = (n: string) => `poster-${n}.jpg`;

export const CROPS: Crop[] = [
  ...["bege", "vinho", "marinho"].flatMap((k) => [
    c(`pantalona-${k}`, P(`pantalona-${k}`), 0, 0, 600, 1448),
    c(`pantalona-${k}-ombro`, P(`pantalona-${k}`), 612, 662, 1025, 920),
    c(`pantalona-${k}-cos`, P(`pantalona-${k}`), 612, 928, 1025, 1167),
  ]),
  c("conjunto-bordado-azul", P("conjunto-bordado-azul"), 0, 0, 540, 1448),
  c("conjunto-bordado-azul-top", P("conjunto-bordado-azul"), 555, 620, 835, 1020),
  c("vestido-bordado-branco", P("vestido-bordado-branco"), 0, 0, 490, 1448),
  c("vestido-bordado-branco-frente", P("vestido-bordado-branco"), 497, 572, 817, 840),
  c("vestido-bordado-branco-costas", P("vestido-bordado-branco"), 497, 860, 817, 1090),
  c("vestido-lesie-azul", P("vestido-lesie-azul"), 0, 0, 515, 1448),
  c("vestido-lesie-azul-frente", P("vestido-lesie-azul"), 530, 590, 828, 848),
  c("vestido-lesie-azul-costas", P("vestido-lesie-azul"), 530, 862, 828, 1095),
  ...["preto", "azul"].flatMap((k) => [
    c(`indiano-${k}`, P(`indiano-${k}`), 0, 0, 530, 1448),
    c(`indiano-${k}-frente`, P(`indiano-${k}`), 540, 572, 825, 835),
    c(`indiano-${k}-costas`, P(`indiano-${k}`), 540, 848, 825, 1085),
  ]),
  c("indiano-coral", P("indiano-coral"), 0, 0, 615, 1448),
  c("indiano-coral-frente", P("indiano-coral"), 632, 540, 866, 795),
  c("indiano-coral-costas", P("indiano-coral"), 632, 810, 866, 1055),
];

export const COLORS: { name: string; hex?: string; swatch?: string }[] = [
  { name: "Bege", hex: "#D8C3A5" },
  { name: "Vinho", hex: "#5B1F22" },
  { name: "Azul marinho", hex: "#1F2A4D" },
  { name: "Branco e azul", swatch: "radial-gradient(circle at 35% 35%, #4a7fd0 0 22%, transparent 23%), radial-gradient(circle at 70% 70%, #4a7fd0 0 16%, transparent 17%), #f7f7f5" },
  { name: "Branco e dourado", swatch: "radial-gradient(circle at 35% 35%, #c9a24a 0 20%, transparent 21%), radial-gradient(circle at 70% 70%, #c9a24a 0 15%, transparent 16%), #fbfaf6" },
  { name: "Azul claro", hex: "#A9C8E8" },
  { name: "Preto e dourado", swatch: "radial-gradient(circle at 35% 35%, #c9a24a 0 20%, transparent 21%), radial-gradient(circle at 70% 70%, #c9a24a 0 15%, transparent 16%), #2a2a2c" },
  { name: "Azul estampado", swatch: "radial-gradient(circle at 35% 35%, #d9c98f 0 18%, transparent 19%), #3d7cc9" },
  { name: "Coral", hex: "#D9545A" },
];

const NOTE = "Peça única (pôster de dez/2026): 1 unidade. Se vender pelo WhatsApp ou na loja, baixe o estoque.";

const pantalona = (k: string, color: string, size: string, alt: string): SeedProduct => ({
  slug: `conjunto-pantalona-sarjada-${k}`,
  name: `Conjunto Pantalona Sarjada ${color}`,
  subtitle: "Regata com botões · pantalona de cintura alta",
  category: "conjuntos",
  status: "active",
  price: 19700,
  isNew: true,
  description:
    "Regata de decote V com botões no ombro e pantalona de cintura alta com pesponto frontal, botões no cós e bolsos. Tecido sarjado: conforto, caimento impecável e elegância atemporal.",
  fitNotes: `Peça única no tamanho ${size}.`,
  variants: [{ color, size }],
  images: [
    { crop: `pantalona-${k}`, color, alt, focalY: 30 },
    { crop: `pantalona-${k}-ombro`, color, alt: "Detalhe dos botões no ombro da regata", focalY: 50 },
    { crop: `pantalona-${k}-cos`, color, alt: "Detalhe dos botões no cós da pantalona", focalY: 50 },
  ],
  internalNotes: NOTE,
});

const indiano = (k: string, color: string, alt: string): SeedProduct => ({
  slug: `vestido-estilo-indiano-${k}`,
  name: `Vestido Estilo Indiano ${color}`,
  subtitle: "Longo frente única · amarração com tassel",
  category: "vestidos",
  status: "active",
  price: 19700,
  isNew: true,
  description:
    "Vestido longo frente única, leve e fluido, com decote V, cintura franzida e saia em camadas. Amarração no pescoço com tassel e tecido confortável com textura delicada.",
  fitNotes: "Peça única. Consulte o tamanho pelo WhatsApp antes de fechar o pedido.",
  variants: [{ color }],
  images: [
    { crop: `indiano-${k}`, color, alt, focalY: 30 },
    { crop: `indiano-${k}-frente`, color, alt: "Detalhe do decote V frente única", focalY: 50 },
    { crop: `indiano-${k}-costas`, color, alt: "Costas nuas com amarração e tassel", focalY: 50 },
  ],
  internalNotes: NOTE + " O pôster não informa o tamanho: cadastre o tamanho no painel.",
});

export const PRODUCTS: SeedProduct[] = [
  {
    slug: "vestido-bordado-branco",
    name: "Vestido Bordado Branco",
    subtitle: "Midi com bordado dourado · alças de babado",
    category: "vestidos",
    status: "active",
    price: 35000,
    featured: true,
    isNew: true,
    description:
      "Vestido midi branco com bordado exclusivo em dourado, alças com babado e barra recortada. Elástico nas costas para mais conforto. Leveza, elegância e detalhes que encantam.",
    fitNotes: "Peça única no tamanho M.",
    variants: [{ color: "Branco e dourado", size: "M" }],
    images: [
      { crop: "vestido-bordado-branco", color: "Branco e dourado", alt: "Modelo vestindo vestido midi branco com bordado dourado e alças de babado", focalY: 30 },
      { crop: "vestido-bordado-branco-frente", color: "Branco e dourado", alt: "Detalhe do bordado dourado no busto", focalY: 50 },
      { crop: "vestido-bordado-branco-costas", color: "Branco e dourado", alt: "Costas com elástico e alças de babado", focalY: 50 },
    ],
    internalNotes: NOTE,
  },
  {
    slug: "vestido-bordado-em-lesie-azul",
    name: "Vestido Bordado em Lesie Azul",
    subtitle: "Midi em lesie · alças de babado",
    category: "vestidos",
    status: "active",
    price: 35000,
    featured: true,
    isNew: true,
    description:
      "Vestido midi azul claro em tecido lesie bordado, com alças de babado e barra recortada. Elástico nas costas para mais conforto. Leveza, charme e um caimento impecável.",
    fitNotes: "Peça única no tamanho G.",
    variants: [{ color: "Azul claro", size: "G" }],
    images: [
      { crop: "vestido-lesie-azul", color: "Azul claro", alt: "Modelo vestindo vestido midi azul claro em lesie bordado", focalY: 30 },
      { crop: "vestido-lesie-azul-frente", color: "Azul claro", alt: "Detalhe do bordado em lesie no busto", focalY: 50 },
      { crop: "vestido-lesie-azul-costas", color: "Azul claro", alt: "Costas com elástico e alças de babado", focalY: 50 },
    ],
    internalNotes: NOTE,
  },
  {
    slug: "conjunto-bordado-saia-e-top",
    name: "Conjunto Bordado Saia e Top",
    subtitle: "Top com bojo · saia midi bordada",
    category: "conjuntos",
    status: "active",
    price: 33000,
    featured: true,
    isNew: true,
    description:
      "Conjunto de top de alças e saia midi com bolsos, em tecido branco com bordado exclusivo de folhas e flores azuis e barra recortada. Leveza, elegância e detalhes que encantam.",
    fitNotes: "Peça única. Veste até o G.",
    variants: [{ color: "Branco e azul", size: "Único" }],
    images: [
      { crop: "conjunto-bordado-azul", color: "Branco e azul", alt: "Modelo vestindo conjunto de top e saia midi brancos com bordado azul", focalY: 30 },
      { crop: "conjunto-bordado-azul-top", color: "Branco e azul", alt: "Detalhe do top bordado com alças", focalY: 50 },
    ],
    internalNotes: NOTE,
  },
  pantalona("bege", "Bege", "M", "Modelo vestindo conjunto bege de regata e pantalona sarjada"),
  pantalona("vinho", "Vinho", "GG", "Modelo vestindo conjunto vinho de regata e pantalona sarjada"),
  pantalona("marinho", "Azul marinho", "G", "Modelo vestindo conjunto azul marinho de regata e pantalona sarjada"),
  indiano("preto", "Preto e dourado", "Modelo vestindo vestido longo frente única preto com estampa dourada"),
  indiano("azul", "Azul estampado", "Modelo vestindo vestido longo frente única azul com estampa dourada"),
  indiano("coral", "Coral", "Modelo vestindo vestido longo frente única coral com saia em camadas"),
];

export const COLLECTION = { key: "pecas-unicas-dez-2026", crops: CROPS, colors: COLORS, products: PRODUCTS };

/** WhatsApp da loja (cartão da loja: (66) 9 9985-5523). Só preenche se estiver vazio no painel. */
export const WHATSAPP_LOJA = {
  key: "whatsapp-loja-dez-2026",
  crops: [],
  colors: [],
  products: [],
  apply: async (db: Db) => {
    const [row] = await db.select().from(s.settings).where(eq(s.settings.key, "store"));
    const store = (row?.value ?? {}) as Record<string, unknown>;
    if (store.whatsapp) return;
    const value = { ...store, whatsapp: "66999855523", phone: store.phone || "(66) 99985-5523" };
    await db.insert(s.settings).values({ key: "store", value })
      .onConflictDoUpdate({ target: s.settings.key, set: { value } });
  },
};

/** Vestidos Estilo Indiano: a loja confirmou tamanho único, veste até o G. */
export const INDIANO_TAMANHO = {
  key: "indiano-tamanho-unico",
  crops: [],
  colors: [],
  products: [],
  apply: async (db: Db) => {
    let [unico] = await db.select().from(s.sizes).where(eq(s.sizes.label, "Único"));
    if (!unico) [unico] = await db.insert(s.sizes).values({ label: "Único", sortOrder: 99 }).returning();
    for (const k of ["preto", "azul", "coral"]) {
      const [prod] = await db.select().from(s.products).where(eq(s.products.slug, `vestido-estilo-indiano-${k}`));
      if (!prod) continue;
      await db.update(s.productVariants).set({ sizeId: unico.id }).where(eq(s.productVariants.productId, prod.id));
      await db.update(s.products).set({
        fitNotes: "Peça única. Tamanho único: veste até o G.",
        internalNotes: NOTE,
      }).where(eq(s.products.id, prod.id));
    }
  },
};
