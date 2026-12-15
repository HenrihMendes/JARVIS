/**
 * Coleção Verão (dezembro/2026) — enviada pela loja em pôsteres de divulgação.
 * Entra no banco UMA vez (ver applyCollections em seed/run.ts), mesmo com a loja já no ar.
 * Mesmas regras do catálogo inicial: preço/tamanho/cor só o que o pôster mostra;
 * sem tamanho → rascunho; estoque 1 un. por variação até a loja confirmar.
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

// Pôsteres retrato (1086×1448): a foto fica à esquerda, textos e detalhes à direita.
const left = (out: string, src: string, h = 1448) => c(out, src, 0, 0, 600, h);
// Pôsteres do Conjunto Verão (1199×1312): frente à esquerda, costas no quadro superior direito.
const front = (out: string, src: string) => c(out, src, 0, 0, 455, 1312);
const back = (out: string, src: string) => c(out, src, 805, 0, 1199, 722);

export const CROPS: Crop[] = [
  left("plus-azul", "poster-plus-azul.jpg"),
  left("plus-preto", "poster-plus-preto.jpg"),
  left("plus-rosa", "poster-plus-rosa.jpg", 1446),
  left("plus-vermelho", "poster-plus-vermelho.jpg"),
  left("plus-marrom", "poster-plus-marrom.jpg"),
  front("verao-arara", "poster-verao-arara.jpg"),
  back("verao-arara-costas", "poster-verao-arara.jpg"),
  c("verao-arara-short", "poster-verao-arara.jpg", 860, 735, 1199, 1312),
  front("verao-azulejo", "poster-verao-azulejo.jpg"),
  back("verao-azulejo-costas", "poster-verao-azulejo.jpg"),
  front("verao-turquesa", "poster-verao-turquesa.jpg"),
  back("verao-turquesa-costas", "poster-verao-turquesa.jpg"),
  front("verao-vermelho", "poster-verao-vermelho.jpg"),
  back("verao-vermelho-costas", "poster-verao-vermelho.jpg"),
  left("linho-menta", "poster-linho-menta.jpg"),
  left("linho-azul", "poster-linho-azul.jpg"),
  left("linho-amarelo", "poster-linho-amarelo.jpg"),
  left("trico-preto", "poster-trico-preto.jpg"),
  left("trico-vinho", "poster-trico-vinho.jpg"),
  left("trico-bege", "poster-trico-bege.jpg"),
  left("trico-caramelo", "poster-trico-caramelo.jpg"),
];

export const COLORS: { name: string; hex?: string; swatch?: string }[] = [
  // Já existem no catálogo inicial; ficam aqui só para o caso de terem sido apagadas.
  { name: "Preto", hex: "#141414" },
  { name: "Bege", hex: "#D8C3A5" },
  { name: "Vinho", hex: "#5B1F22" },
  { name: "Azul serenity", hex: "#9DBCE3" },
  { name: "Azul royal", hex: "#4A7FD0" },
  { name: "Rosa bebê", hex: "#F2B8D0" },
  { name: "Vermelho", hex: "#B3121B" },
  { name: "Marrom", hex: "#5C3420" },
  { name: "Verde menta", hex: "#9FD4BE" },
  { name: "Amarelo manteiga", hex: "#F3E9A0" },
  { name: "Caramelo", hex: "#8E6B55" },
  { name: "Arara azul e amarela", swatch: "radial-gradient(circle at 30% 30%, #2f5fb8 0 22%, transparent 23%), radial-gradient(circle at 70% 65%, #f2c531 0 20%, transparent 21%), #f6f3ec" },
  { name: "Tucano azul", swatch: "radial-gradient(circle at 30% 30%, #2147b0 0 24%, transparent 25%), radial-gradient(circle at 70% 65%, #2147b0 0 18%, transparent 19%), #f6f6f4" },
  { name: "Tucano turquesa", swatch: "radial-gradient(circle at 30% 30%, #f08a24 0 22%, transparent 23%), radial-gradient(circle at 70% 65%, #2aa3a8 0 20%, transparent 21%), #f6f6f4" },
  { name: "Tucano vermelho", swatch: "radial-gradient(circle at 30% 30%, #e0457b 0 22%, transparent 23%), radial-gradient(circle at 70% 65%, #c4161c 0 20%, transparent 21%), #f3ece2" },
];

const NOTE =
  "Coleção Verão (pôsteres de dez/2026). CONFIRME: estoque real (cadastrado 1 un. por variação), composição do tecido e cuidados de lavagem.";

export const PRODUCTS: SeedProduct[] = [
  {
    slug: "conjunto-verao-estampado",
    name: "Conjunto Verão Estampado",
    subtitle: "Blusa com laço nas costas · short com cordão",
    category: "conjuntos",
    status: "active",
    price: 9900,
    featured: true,
    isNew: true,
    description:
      "Leve, fresco e cheio de estilo. Blusa de alças com barra em ponta e amarração em laço nas costas, e short confortável com cós de elástico, cordão e bolsos. Estampas exclusivas de aves brasileiras e flores, com faixas que contornam a peça.",
    fitNotes: "Disponível no tamanho M. Fale com a gente para tirar dúvidas de medidas.",
    variants: [
      { color: "Arara azul e amarela", size: "M" },
      { color: "Tucano azul", size: "M" },
      { color: "Tucano turquesa", size: "M" },
      { color: "Tucano vermelho", size: "M" },
    ],
    images: [
      { crop: "verao-arara", color: "Arara azul e amarela", alt: "Modelo vestindo conjunto de verão branco com estampa de arara azul e amarela e flores", focalY: 30 },
      { crop: "verao-arara-costas", color: "Arara azul e amarela", alt: "Costas da blusa do conjunto de verão com amarração em laço", focalY: 35 },
      { crop: "verao-arara-short", color: "Arara azul e amarela", alt: "Short do conjunto de verão com estampa de arara e cós com cordão", focalY: 40 },
      { crop: "verao-azulejo", color: "Tucano azul", alt: "Modelo vestindo conjunto de verão branco com estampa de tucano e flores em azul", focalY: 30 },
      { crop: "verao-azulejo-costas", color: "Tucano azul", alt: "Costas da blusa azul e branca com amarração em laço", focalY: 35 },
      { crop: "verao-turquesa", color: "Tucano turquesa", alt: "Modelo vestindo conjunto de verão branco com tucano em voo e flores laranja e rosa", focalY: 30 },
      { crop: "verao-turquesa-costas", color: "Tucano turquesa", alt: "Costas da blusa com faixas turquesa e amarração em laço", focalY: 35 },
      { crop: "verao-vermelho", color: "Tucano vermelho", alt: "Modelo vestindo conjunto de verão creme com tucano, peônias rosa e faixas vermelhas", focalY: 30 },
      { crop: "verao-vermelho-costas", color: "Tucano vermelho", alt: "Costas da blusa com faixas vermelhas e amarração em laço", focalY: 35 },
    ],
    internalNotes: NOTE,
  },
  {
    slug: "conjunto-linho-regata-e-short",
    name: "Conjunto Linho",
    subtitle: "Regata · short de alfaiataria",
    category: "conjuntos",
    status: "active",
    price: 21800,
    featured: true,
    isNew: true,
    description:
      "Regata de gola redonda com caimento reto e short de alfaiataria com passantes, botão e bolsos laterais. Um conjunto prático e elegante para os dias quentes, que também funciona separado.",
    fitNotes: "Disponível nos tamanhos P, M e G.",
    variants: ["Verde menta", "Azul serenity", "Amarelo manteiga"].flatMap((color) =>
      ["P", "M", "G"].map((size) => ({ color, size })),
    ),
    images: [
      { crop: "linho-menta", color: "Verde menta", alt: "Modelo vestindo conjunto verde menta com regata e short de alfaiataria", focalY: 30 },
      { crop: "linho-azul", color: "Azul serenity", alt: "Modelo vestindo conjunto azul claro com regata e short de alfaiataria", focalY: 30 },
      { crop: "linho-amarelo", color: "Amarelo manteiga", alt: "Modelo vestindo conjunto amarelo manteiga com regata e short de alfaiataria", focalY: 30 },
    ],
    internalNotes: NOTE,
  },
  {
    slug: "conjunto-trico-cardigan-e-saia-plissada",
    name: "Conjunto Tricô",
    subtitle: "Cardigã de botões · saia plissada",
    category: "conjuntos",
    status: "active",
    price: 25000,
    isNew: true,
    description:
      "Cardigã de tricô com decote V, manga curta e botões, acompanhado de saia plissada no mesmo fio. Listras em cor contrastante no decote, nas mangas e na barra dão o toque clássico.",
    fitNotes: "Disponível no tamanho M.",
    variants: [
      { color: "Preto", size: "M" },
      { color: "Vinho", size: "M" },
      { color: "Bege", size: "M" },
      { color: "Caramelo", size: "M" },
    ],
    images: [
      { crop: "trico-preto", color: "Preto", alt: "Modelo vestindo conjunto de tricô preto com listras brancas, cardigã e saia plissada", focalY: 30 },
      { crop: "trico-vinho", color: "Vinho", alt: "Modelo vestindo conjunto de tricô vinho com listras pretas, cardigã e saia plissada", focalY: 30 },
      { crop: "trico-bege", color: "Bege", alt: "Modelo vestindo conjunto de tricô bege com listras azul-marinho, cardigã e saia plissada", focalY: 30 },
      { crop: "trico-caramelo", color: "Caramelo", alt: "Modelo vestindo conjunto de tricô caramelo com listras brancas, cardigã e saia plissada", focalY: 30 },
    ],
    internalNotes: NOTE,
  },
  {
    slug: "conjunto-plus-size-com-cinto",
    name: "Conjunto Plus Size com Cinto",
    subtitle: "Top de alças · short com cinto e corrente",
    category: "conjuntos",
    status: "draft",
    price: 19700,
    isNew: true,
    description:
      "Top de alças com faixa dobrada no decote e short de pregas com bolsos, em tecido texturizado canelado. Acompanha cinto do mesmo tecido com fivela dourada e corrente.",
    variants: [
      { color: "Azul royal" },
      { color: "Preto" },
      { color: "Rosa bebê" },
      { color: "Vermelho" },
      { color: "Marrom" },
    ],
    images: [
      { crop: "plus-azul", color: "Azul royal", alt: "Modelo plus size vestindo conjunto azul de top e short com cinto de fivela dourada", focalY: 30 },
      { crop: "plus-preto", color: "Preto", alt: "Modelo plus size vestindo conjunto preto de top e short com cinto de fivela dourada", focalY: 30 },
      { crop: "plus-rosa", color: "Rosa bebê", alt: "Modelo plus size vestindo conjunto rosa bebê de top e short com cinto de fivela dourada", focalY: 30 },
      { crop: "plus-vermelho", color: "Vermelho", alt: "Modelo plus size vestindo conjunto vermelho de top e short com cinto de fivela dourada", focalY: 30 },
      { crop: "plus-marrom", color: "Marrom", alt: "Modelo plus size vestindo conjunto marrom de top e short com cinto de fivela dourada", focalY: 30 },
    ],
    internalNotes:
      "RASCUNHO: o pôster informa R$ 197,00 mas não informa os tamanhos. Cadastre os tamanhos (variações) e o estoque e mude para Ativo.",
  },
];

export const COLLECTION = { key: "verao-2026", crops: CROPS, colors: COLORS, products: PRODUCTS };

/** Capa da home e banner de campanha da coleção (aplicados à parte, depois dos produtos). */
export const VITRINE = {
  key: "verao-2026-vitrine",
  crops: CROPS.filter((c) => ["verao-turquesa", "linho-menta", "trico-vinho", "trico-bege"].includes(c.out)),
  colors: [],
  products: [],
  banners: [
    {
      placement: "hero" as const,
      eyebrow: "Nova coleção · Verão",
      title: "Chegou o verão.",
      subtitle: "Leve, fresca e cheia de estilo: conjuntos estampados, linho e tricô.",
      ctaLabel: "Ver a coleção",
      ctaHref: "/loja?ordem=novidades",
      media: "verao-turquesa",
      secondary: "linho-menta",
    },
    {
      placement: "campaign" as const,
      eyebrow: "Conjunto Tricô",
      title: "Clássico que nunca sai de moda.",
      subtitle: "Cardigã de botões e saia plissada, com listras contrastantes. Em preto, vinho, bege e caramelo.",
      ctaLabel: "Ver o tricô",
      ctaHref: "/produto/conjunto-trico-cardigan-e-saia-plissada",
      media: "trico-vinho",
      secondary: "trico-bege",
    },
  ],
};

/**
 * Plus Size liberado (dez/2026): a loja informou que é tamanho único, veste até o 44,
 * e que tem 1 peça de cada cor.
 */
export const PLUS_SIZE_LIBERADO = {
  key: "verao-2026-plus-size",
  crops: [],
  colors: [],
  products: [],
  apply: async (db: Db) => {
    const [prod] = await db.select().from(s.products).where(eq(s.products.slug, "conjunto-plus-size-com-cinto"));
    if (!prod) return;
    const [unico] = await db.select().from(s.sizes).where(eq(s.sizes.label, "Único"));
    await db
      .update(s.productVariants)
      .set({ sizeId: unico?.id ?? null, stock: 1, active: true })
      .where(eq(s.productVariants.productId, prod.id));
    await db
      .update(s.products)
      .set({
        status: "active",
        publishedAt: prod.publishedAt ?? new Date(),
        featured: true,
        fitNotes: "Tamanho único: veste até o 44. Fale com a gente para tirar dúvidas de medidas.",
        internalNotes: "Coleção Verão. Tamanho único (veste até 44), 1 peça de cada cor, conforme a loja informou.",
      })
      .where(eq(s.products.id, prod.id));
  },
};
