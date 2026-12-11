/**
 * Identidade da marca. O MESMO código atende várias lojas: a marca é escolhida no build pela
 * variável BRAND (embutida pelo next.config). Sem BRAND → "nasilvana" (loja original).
 *
 * Aqui ficam só textos e ativos de identidade. Dados comerciais (WhatsApp, CNPJ, endereço,
 * preços, frete) continuam no banco e são editados no painel.
 */
import { SUNFLOWER } from "./sunflower";
import { LOGO_MONO } from "@/components/brand/logo-paths";

export type Brand = {
  id: "nasilvana" | "girassol";
  name: string;
  shortName: string;
  /** Segmento curto, usado em títulos e na faixa animada. Ex.: "Moda feminina". */
  segment: string;
  city: string;
  state: string;
  seoTitle: string;
  seoDescription: string;
  catalogDescription: string;
  manifesto: string;
  /** Rótulo vertical ao lado da foto de abertura. */
  heroSide: string;
  /** Palavras extras da faixa animada (além das categorias). */
  marquee: string[];
  sectionTitles: { featured: [string, string]; categories: [string, string]; fresh: [string, string] };
  statementDescriptor: string;
  skuPrefix: string;
  logo:
    | { kind: "svg"; ratios: { full: number; word: number; "full-small": number }; base: string }
    | { kind: "text"; kicker: string; word: string };
  monogram: { viewBox: string; d: string; fillRule?: "evenodd" | "nonzero" };
  assets: { icon: string; appleIcon: string; icon192: string; icon512: string; og: string };
  theme: { paper: string; ink: string };
  /** Instagram público da marca (padrão até a loja preencher no painel). */
  instagram?: string;
  /** Seção "presentes e kits" na home, com atendimento pelo WhatsApp/Instagram. */
  gifts?: { eyebrow: string; title: [string, string]; text: string; steps: string[]; productSlug: string; cta: string };
  /** Versão de apresentação: exibe aviso fixo e bloqueia o checkout real. */
  demo: boolean;
};

const NASILVANA: Brand = {
  id: "nasilvana",
  name: "Nasil Vana Store",
  shortName: "Nasil Vana",
  segment: "Moda feminina",
  city: "Sinop",
  state: "MT",
  seoTitle: "Nasil Vana Store — Moda feminina em Sinop, MT",
  seoDescription:
    "Moda feminina com elegância e personalidade: corsets, vestidos, conjuntos e alfaiataria. Loja em Sinop, MT, com compra online e pagamento seguro.",
  catalogDescription:
    "Corsets, vestidos, conjuntos de alfaiataria, blusas e saias. Moda feminina da Nasil Vana Store, em Sinop, MT, com compra online.",
  manifesto:
    "Peças escolhidas para mulheres que se vestem para si mesmas — com elegância, personalidade e a confiança de quem sabe o que quer.",
  heroSide: "Nasil Vana",
  marquee: ["Moda feminina"],
  sectionTitles: { featured: ["Escolhidas", "para você"], categories: ["Explore", "por estilo"], fresh: ["Acabaram", "de chegar"] },
  statementDescriptor: "NASILVANA",
  skuPrefix: "NV",
  logo: { kind: "svg", ratios: { full: 4206 / 1214, word: 2490 / 1200, "full-small": 4167 / 1204 }, base: "/brand/logo-" },
  monogram: LOGO_MONO,
  assets: { icon: "/brand/icon.svg", appleIcon: "/brand/apple-icon.png", icon192: "/icon-192.png", icon512: "/icon-512.png", og: "/og-default.jpg" },
  theme: { paper: "#f6f2eb", ink: "#121110" },
  demo: false,
};

const GIRASSOL: Brand = {
  id: "girassol",
  name: "Lojinha da Girassol",
  shortName: "Girassol",
  segment: "Lingerie e pijamas",
  city: "Sinop",
  state: "MT",
  seoTitle: "Lojinha da Girassol — Lingerie e pijamas em Sinop, MT",
  seoDescription:
    "Lingeries, pijamas e camisolas para toda a família, com presentes e kits personalizados. Loja em Sinop, MT, com compra online e pagamento seguro.",
  catalogDescription:
    "Pijamas, camisolas e lingeries da Lojinha da Girassol, em Sinop, MT, com compra online e atendimento pelo WhatsApp.",
  manifesto:
    "Conforto para as noites doces e para as manhãs sem pressa — peças delicadas, escolhidas com carinho para você e para quem você ama presentear.",
  heroSide: "Lojinha da Girassol",
  marquee: ["Moda íntima", "Presentes"],
  sectionTitles: { featured: ["Escolhidas", "com carinho"], categories: ["Para cada", "momento"], fresh: ["Acabaram", "de chegar"] },
  statementDescriptor: "GIRASSOL",
  skuPrefix: "SG",
  logo: { kind: "text", kicker: "Lojinha da", word: "Girassol" },
  monogram: SUNFLOWER,
  assets: {
    icon: "/brand/girassol/icon.svg",
    appleIcon: "/brand/girassol/apple-icon.png",
    icon192: "/brand/girassol/icon-192.png",
    icon512: "/brand/girassol/icon-512.png",
    og: "/brand/girassol/og.jpg",
  },
  theme: { paper: "#fbf6ec", ink: "#2a1c10" },
  instagram: "@solferreira_snp",
  gifts: {
    eyebrow: "Presentes e kits personalizados",
    title: ["Um presente", "feito com carinho"],
    text: "Escolha as peças, a gente monta o kit e entrega pronto para presentear — para o amigo secreto, aniversário ou só para dizer que lembrou.",
    steps: ["Escolha o pijama ou a lingerie", "Diga para quem é e o seu orçamento", "Receba o kit embalado para presente"],
    productSlug: "pijama-xadrez-lacos",
    cta: "Montar meu kit",
  },
  demo: true,
};

const BRANDS = { nasilvana: NASILVANA, girassol: GIRASSOL } as const;

export const brand: Brand = BRANDS[(process.env.BRAND as keyof typeof BRANDS) || "nasilvana"] ?? NASILVANA;
export const waGreeting = (extra = "") => `Olá! Vim pelo site da ${brand.name}${extra ? ` ${extra}` : "."}`;
