/**
 * Peças de festa (dez/2026): tons quentes para Natal e Ano-Novo. Peça única, 1 un. cada.
 * Sem tamanho no pôster (Conjunto Natal com cinto e Vestido Amarelo) → sem tamanho, com aviso para consultar.
 * Também troca a capa do site ("Chegou o verão.") por uma capa de festas, como a loja pediu.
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
const H = 1448;

export const CROPS: Crop[] = [
  c("lerizz-preto", P("lerizz-preto"), 0, 0, 560, H),
  c("macaquinho-vermelho", P("macaquinho-vermelho"), 0, 0, 680, H),
  c("macaquinho-vermelho-costas", P("macaquinho-vermelho"), 690, 620, 1040, 960),
  c("marmorena-vinho", P("marmorena-vinho"), 0, 0, 520, H),
  c("marmorena-vinho-costas", P("marmorena-vinho"), 465, 585, 770, 1010),
  c("vestido-viscose-marsala", P("vestido-viscose-marsala"), 0, 0, 620, H),
  c("macacao-vinho", P("macacao-vinho"), 0, 0, 440, H),
  c("macacao-vinho-costas", P("macacao-vinho"), 455, 30, 685, 585),
  c("macacao-vinho-cordao", P("macacao-vinho"), 420, 620, 720, 995),
  c("alpacha-vinho", P("alpacha-vinho"), 0, 0, 600, H),
  c("natal-peplum-vermelho", P("natal-peplum-vermelho"), 0, 0, 540, H),
  c("natal-saia-vermelho", P("natal-saia-vermelho"), 0, 0, 590, H),
  c("vestido-amarelo", P("vestido-amarelo"), 0, 0, 630, H),
];

export const COLORS: { name: string; hex?: string; swatch?: string }[] = [
  { name: "Preto com off-white", swatch: "linear-gradient(90deg, #141414 0 70%, #efe6d2 70% 78%, #141414 78%)" },
  { name: "Vermelho", hex: "#B3121B" },
  { name: "Ameixa", hex: "#5E1F45" },
  { name: "Marsala", hex: "#7A4A45" },
  { name: "Vinho", hex: "#5B1F22" },
  { name: "Amarelo", hex: "#F3E39A" },
];

const NOTE = "Peça única de festas (pôster de dez/2026): 1 unidade. Se vender pelo WhatsApp ou na loja, baixe o estoque.";

type P1 = { slug: string; name: string; subtitle: string; category: string; price: number; color: string; size?: string;
  fit: string; description: string; images: [string, string][] };
const one = (p: P1): SeedProduct => ({
  slug: p.slug, name: p.name, subtitle: p.subtitle, category: p.category, status: "active", price: p.price,
  featured: true, isNew: true, description: p.description, fitNotes: p.fit,
  variants: [p.size ? { color: p.color, size: p.size } : { color: p.color }],
  images: p.images.map(([crop, alt], i) => ({ crop, color: p.color, alt, focalY: i ? 50 : 30 })),
  internalNotes: p.size ? NOTE : NOTE + " O pôster não informa o tamanho: cadastre no painel.",
});

export const PRODUCTS: SeedProduct[] = [
  one({ slug: "conjunto-natal-saia-e-cropped-vermelho", name: "Conjunto Natal Saia e Cropped", subtitle: "Cropped de mangas amplas · saia longa com botões",
    category: "conjuntos", price: 29500, color: "Vermelho", size: "M", fit: "Peça única no tamanho M.",
    description: "Conjunto vermelho de cropped com decote quadrado e mangas amplas e saia longa em camadas com botões dourados, com bordado delicado de flores. Perfeito para o Natal.",
    images: [["natal-saia-vermelho", "Modelo vestindo conjunto vermelho de cropped e saia longa com bordado de flores"]] }),
  one({ slug: "conjunto-natal-com-cinto-vermelho", name: "Conjunto Natal com Cinto", subtitle: "Top peplum de alças · calça reta",
    category: "conjuntos", price: 28500, color: "Vermelho", fit: "Peça única. Consulte o tamanho pelo WhatsApp antes de fechar o pedido.",
    description: "Conjunto vermelho de top de alças com babado peplum e cinto de fivela dourada, com calça reta de bolsos. Elegante para as festas de fim de ano.",
    images: [["natal-peplum-vermelho", "Modelo vestindo conjunto vermelho de top peplum com cinto e calça reta"]] }),
  one({ slug: "macaquinho-vermelho", name: "Macaquinho Vermelho", subtitle: "Decote transpassado · laço nas costas",
    category: "vestidos", price: 25000, color: "Vermelho", size: "Único", fit: "Peça única. Veste até o 40.",
    description: "Macaquinho vermelho de alças com decote transpassado, recortes na cintura, babados em camadas e laço nas costas. Moderno, charmoso, confortável e versátil.",
    images: [["macaquinho-vermelho", "Modelo vestindo macaquinho vermelho com decote transpassado e babados"], ["macaquinho-vermelho-costas", "Costas do macaquinho com laço"]] }),
  one({ slug: "macacao-elegante-vinho", name: "Macacão Elegante", subtitle: "Alças finas · pantalona com cordão",
    category: "conjuntos", price: 41990, color: "Vinho", size: "M", fit: "Peça única no tamanho M.",
    description: "Macacão vinho de alças finas com botões frontais e perna pantalona. Acompanha cordão com ponteiras douradas para amarrar na cintura. Caimento leve e confortável.",
    images: [["macacao-vinho", "Modelo vestindo macacão vinho de alças com pantalona e cordão na cintura"], ["macacao-vinho-costas", "Costas do macacão vinho"], ["macacao-vinho-cordao", "Detalhe do cordão com ponteiras douradas"]] }),
  one({ slug: "conjunto-marmorena-ameixa", name: "Conjunto Marmorena", subtitle: "Blusa transpassada · calça reta",
    category: "conjuntos", price: 35000, color: "Ameixa", size: "GG", fit: "Peça única no tamanho GG.",
    description: "Conjunto de blusa de manga curta com recorte transpassado e calça reta com bolsos. Elegância e conforto na medida certa, em tecido leve.",
    images: [["marmorena-vinho", "Modelo vestindo conjunto ameixa de blusa transpassada e calça reta"], ["marmorena-vinho-costas", "Costas da blusa do conjunto"]] }),
  one({ slug: "vestido-viscose-marsala", name: "Vestido Viscose", subtitle: "Longo · mangas bufantes",
    category: "vestidos", price: 19000, color: "Marsala", size: "GG", fit: "Peça única no tamanho GG.",
    description: "Vestido longo de viscose com decote quadrado, mangas bufantes e barra com babado. Leve e confortável para as festas de fim de ano.",
    images: [["vestido-viscose-marsala", "Modelo vestindo vestido longo marsala de viscose com mangas bufantes"]] }),
  one({ slug: "conjunto-alpacha-viscose-sarjada", name: "Conjunto Alpacha", subtitle: "Camisa com cordão · calça · viscose sarjada",
    category: "conjuntos", price: 30000, color: "Vinho", size: "P", fit: "Peça única no tamanho P.",
    description: "Conjunto em viscose sarjada (Inicial A): camisa com bolsos, mangas dobráveis e cordão na cintura, com calça reta. De R$ 499,90 por R$ 300,00.",
    images: [["alpacha-vinho", "Modelo vestindo conjunto vinho de camisa com cordão e calça"]] }),
  one({ slug: "conjunto-le-rizz-colete-longo-e-calca", name: "Conjunto Colete Longo e Calça", subtitle: "Le Rizz · última peça",
    category: "conjuntos", price: 36000, color: "Preto com off-white", size: "M", fit: "Peça única no tamanho M (40).",
    description: "Conjunto Le Rizz de colete longo com botões e calça pantalona, em preto com vivos off-white. De R$ 479,90 por R$ 360,00. Última peça!",
    images: [["lerizz-preto", "Modelo vestindo conjunto preto de colete longo e calça com vivos off-white"]] }),
  one({ slug: "vestido-amarelo-frente-unica", name: "Vestido Amarelo", subtitle: "Frente única · cordão na cintura",
    category: "vestidos", price: 25000, color: "Amarelo", fit: "Peça única. Consulte o tamanho pelo WhatsApp antes de fechar o pedido.",
    description: "Vestido amarelo frente única com franzido no decote, cordão na cintura e barra com babado. Amarelo para trazer sorte no Ano-Novo.",
    images: [["vestido-amarelo", "Modelo vestindo vestido amarelo frente única com babado na barra"]] }),
];

export const COLLECTION = {
  key: "festas-dez-2026",
  crops: CROPS,
  colors: COLORS,
  products: PRODUCTS,
  banners: [
    {
      placement: "hero" as const,
      eyebrow: "Festas de fim de ano",
      title: "Look novo para as festas.",
      subtitle: "Tons quentes de vinho e vermelho para brilhar no Natal e no Ano-Novo.",
      ctaLabel: "Ver os looks",
      ctaHref: "/loja?ordem=novidades",
      media: "macacao-vinho",
      secondary: "natal-saia-vermelho",
    },
  ],
  apply: async (db: Db) => {
    // Capa antiga de verão sai do ar.
    await db.update(s.banners).set({ active: false }).where(eq(s.banners.title, "Chegou o verão."));
    // Preço "de" (riscado) das peças em promoção.
    for (const [slug, de] of [["conjunto-alpacha-viscose-sarjada", 49990], ["conjunto-le-rizz-colete-longo-e-calca", 47990]] as const) {
      await db.update(s.products).set({ compareAtCents: de }).where(eq(s.products.slug, slug));
    }
  },
};

/** Pagamento agora é combinado pelo WhatsApp: ajusta as perguntas frequentes que falavam do Mercado Pago. */
export const FAQ_WHATSAPP = {
  key: "faq-pagamento-whatsapp",
  crops: [],
  colors: [],
  products: [],
  apply: async (db: Db) => {
    await db.update(s.faqs).set({
      answer: "Você escolhe as peças no site e envia o pedido pelo WhatsApp. A loja confirma se a peça está disponível e combina com você o pagamento (Pix ou cartão) e a entrega.",
    }).where(eq(s.faqs.question, "Quais formas de pagamento são aceitas?"));
    await db.update(s.faqs).set({ active: false }).where(eq(s.faqs.question, "Meus dados de cartão ficam salvos na loja?"));
  },
};

/** Restante das perguntas frequentes que ainda falavam de pagamento online. */
export const FAQ_WHATSAPP_2 = {
  key: "faq-pagamento-whatsapp-2",
  crops: [],
  colors: [],
  products: [],
  apply: async (db: Db) => {
    await db.update(s.faqs).set({
      answer: "Quando a loja responde no WhatsApp confirmando que a peça está disponível e vocês combinam o pagamento e a entrega.",
    }).where(eq(s.faqs.question, "Quando meu pedido é confirmado?"));
    await db.update(s.faqs).set({
      question: "As peças têm reposição?",
      answer: "A maioria das peças é única: temos uma unidade de cada cor e tamanho. Por isso, quando gostar de uma peça, envie o pedido pelo WhatsApp o quanto antes.",
    }).where(eq(s.faqs.question, "Por quanto tempo a peça fica reservada?"));
  },
};
