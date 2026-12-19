/**
 * Conteúdo inicial por marca (src/brand). A loja original usa os arquivos da raiz de seed/;
 * novas marcas ficam em seed/brands/<marca>/.
 */
import { brand } from "../src/brand";
import type { Crop } from "./crops";
import type { SeedProduct } from "./catalog";
import * as nv from "./catalog";
import { CROPS as NV_CROPS } from "./crops";
import * as gs from "./brands/girassol/catalog";
import { CROPS as GS_CROPS } from "./brands/girassol/crops";
import { COLLECTION as NV_FESTAS, CROPS as NV_FESTAS_CROPS, FAQ_WHATSAPP, FAQ_WHATSAPP_2 } from "./collections/festas-dez-2026";
import { COLLECTION as NV_CAMPONESA, CROPS as NV_CAMPONESA_CROPS, CAMPONESA_MAIS_CORES, MAIS_CROPS as NV_CAMPONESA_MAIS_CROPS } from "./collections/camponesa-dez-2026";
import { COLLECTION as NV_PECAS_DEZ, WHATSAPP_LOJA, INDIANO_TAMANHO } from "./collections/pecas-unicas-dez-2026";
import { COLLECTION as NV_VERAO_2026, VITRINE as NV_VERAO_2026_VITRINE, PLUS_SIZE_LIBERADO } from "./collections/verao-2026";

export type Banner = { placement: "hero" | "campaign"; eyebrow: string; title: string; subtitle: string; ctaLabel: string; ctaHref: string; media: string; secondary: string };
type Shipping = { name: string; description: string; type: "pickup" | "local_delivery"; cepRanges?: string; eta: string; priceCents?: number };

export type BrandSeed = {
  originalsDir: string;
  crops: Crop[];
  categories: { slug: string; name: string; description: string; seoTitle: string; seoDescription: string }[];
  colors: { name: string; hex?: string; swatch?: string }[];
  sizes: string[];
  products: SeedProduct[];
  banners: Banner[];
  shipping: Shipping[];
  tagline: string;
  /** Crops que não viram mídia (ex.: logo usada só nos ícones). */
  skipMedia?: string[];
  /** Ativar frete já no seed (demonstração). A loja real começa com frete desativado. */
  shippingActive: boolean;
  /** Coleções novas: entram no banco uma única vez, mesmo com a loja já no ar. */
  collections: Collection[];
};

export type Collection = {
  key: string;
  crops: Crop[];
  colors: { name: string; hex?: string; swatch?: string }[];
  products: SeedProduct[];
  /** Banners da home (entram na frente dos atuais). */
  banners?: Banner[];
  /** Ajuste pontual em dados já cadastrados (roda uma única vez, junto com a coleção). */
  apply?: (db: ReturnType<typeof import("../src/db/client").createDb>["db"]) => Promise<void>;
};

const city = `${brand.city}`;

const NASILVANA: BrandSeed = {
  originalsDir: "seed/originals",
  crops: [...NV_CROPS, ...NV_VERAO_2026.crops, ...NV_PECAS_DEZ.crops, ...NV_FESTAS_CROPS, ...NV_CAMPONESA_CROPS, ...NV_CAMPONESA_MAIS_CROPS],
  collections: [NV_VERAO_2026, NV_VERAO_2026_VITRINE, PLUS_SIZE_LIBERADO, NV_PECAS_DEZ, WHATSAPP_LOJA, INDIANO_TAMANHO, NV_FESTAS, FAQ_WHATSAPP, FAQ_WHATSAPP_2, NV_CAMPONESA, CAMPONESA_MAIS_CORES],
  categories: nv.SEED_CATEGORIES,
  colors: nv.SEED_COLORS,
  sizes: nv.SEED_SIZES,
  products: nv.SEED_PRODUCTS,
  tagline: "Moda que valoriza você.",
  shippingActive: false,
  banners: [
    { placement: "hero", eyebrow: "Alfaiataria · Corsets · Vestidos", title: "Sofisticação que impõe presença.", subtitle: "Elegância em cada detalhe. Poder em cada escolha.", ctaLabel: "Explorar a loja", ctaHref: "/loja", media: "fivela-azul", secondary: "fivela-bege" },
    { placement: "campaign", eyebrow: "Coleção de corsets", title: "Renda que valoriza.", subtitle: "Femininos e cheios de charme — em renda, jacquard e estampas florais.", ctaLabel: "Ver corsets", ctaHref: "/loja/corsets", media: "corset-renda-preto-modelo", secondary: "corset-floral-colorido-produto" },
    { placement: "campaign", eyebrow: "Para o trabalho e além", title: "Do escritório ao evento.", subtitle: "Peças de alfaiataria e vestidos estruturados para quem escolhe se destacar.", ctaLabel: "Ver vestidos", ctaHref: "/loja/vestidos", media: "vestido-offwhite", secondary: "colete-berinjela" },
  ],
  shipping: [
    { name: "Retirada na loja", description: `Retire seu pedido na loja em ${city} após a confirmação do pagamento.`, type: "pickup", eta: "Disponível após confirmação" },
    { name: `Entrega em ${city}`, description: `Entrega local dentro de ${city}, ${brand.state}.`, type: "local_delivery", cepRanges: "78550000-78559999", eta: "A definir" },
  ],
};

const GIRASSOL: BrandSeed = {
  originalsDir: "seed/brands/girassol/originals",
  crops: GS_CROPS,
  collections: [],
  categories: gs.SEED_CATEGORIES,
  colors: gs.SEED_COLORS,
  sizes: gs.SEED_SIZES,
  products: gs.SEED_PRODUCTS,
  tagline: "Lingeries, pijamas e presentes com carinho.",
  skipMedia: ["logo-selo"],
  shippingActive: true,
  banners: [
    { placement: "hero", eyebrow: "Lingeries · Pijamas · Presentes", title: "Noites doces, manhãs sem pressa.", subtitle: "Moda íntima para toda a família, escolhida com carinho em Sinop.", ctaLabel: "Ver a coleção", ctaHref: "/loja", media: "dulce-marinho", secondary: "lacinhos" },
    { placement: "campaign", eyebrow: "Especial de Natal", title: "Acerte no amigo secreto.", subtitle: "Pijamas delicados que agradam todo mundo — e chegam prontos para presentear.", ctaLabel: "Ver presentes", ctaHref: "/loja/amigo-secreto", media: "xadrez", secondary: "amigo-azul" },
    { placement: "campaign", eyebrow: "Lingerie", title: "Delicada por natureza.", subtitle: "Renda, bordado e acabamento que fazem você se sentir linda todos os dias.", ctaLabel: "Ver lingerie", ctaHref: "/loja/lingerie", media: "renda-branca-sentada", secondary: "renda-branca-detalhe" },
  ],
  shipping: [
    { name: "Retirada combinada", description: `Retire seu pedido em ${city} em horário combinado pelo WhatsApp.`, type: "pickup", eta: "Após a confirmação do pagamento" },
    { name: `Entrega em ${city}`, description: `Entrega local dentro de ${city}, ${brand.state}.`, type: "local_delivery", cepRanges: "78550000-78559999", eta: "Em até 2 dias úteis", priceCents: 1000 },
  ],
};

export const SEED: BrandSeed = brand.id === "girassol" ? GIRASSOL : NASILVANA;
