/**
 * Catálogo de DEMONSTRAÇÃO da Lojinha da Girassol, montado a partir das publicações do Instagram.
 *
 * - Nomes: "Pijama Dulce Coração", "Retrô Amarelo" e "Conjunto Delicado e Romântico" vêm das legendas.
 *   Os demais são descritivos (a legenda não aparecia nas capturas).
 * - PREÇOS, TAMANHOS E ESTOQUE SÃO ILUSTRATIVOS: as capturas não mostram nenhum desses dados.
 *   O site exibe o aviso "versão de apresentação" e bloqueia o pagamento enquanto brand.demo = true.
 * - Produtos da Natura ficam fora: a revenda online pela consultora tem regras próprias da Natura
 *   (Minha Loja / Espaço Digital) e precisa ser confirmada antes.
 */
import type { SeedProduct } from "../../catalog";

const DEMO_NOTE = "DEMONSTRAÇÃO: preço, tamanhos e estoque ilustrativos. Confirme com a loja antes de publicar.";
const SIZES = ["P", "M", "G", "GG"];
const v = (color: string, sizes = SIZES) => sizes.map((size) => ({ color, size, stock: 2 }));

export const SEED_CATEGORIES = [
  {
    slug: "pijamas",
    name: "Pijamas",
    description: "Short dolls e pijamas macios para noites doces e manhãs sem pressa.",
    seoTitle: "Pijamas e short dolls femininos | Lojinha da Girassol",
    seoDescription: "Pijamas e short dolls femininos com renda, estampas e algodão. Lojinha da Girassol, em Sinop, MT, com compra online.",
  },
  {
    slug: "amigo-secreto",
    name: "Amigo Secreto",
    description: "Presentes certeiros para o amigo secreto: pijamas delicados que agradam todo mundo.",
    seoTitle: "Presentes para amigo secreto | Lojinha da Girassol",
    seoDescription: "Ideias de presente para amigo secreto: pijamas e short dolls delicados. Lojinha da Girassol, Sinop, MT.",
  },
  {
    slug: "lingerie",
    name: "Lingerie",
    description: "Conjuntos e sutiãs em renda, com conforto para o dia a dia e charme para as ocasiões especiais.",
    seoTitle: "Lingerie feminina | Lojinha da Girassol",
    seoDescription: "Lingerie feminina em renda: conjuntos e sutiãs delicados. Lojinha da Girassol, em Sinop, MT, com compra online.",
  },
];

export const SEED_COLORS: { name: string; hex?: string; swatch?: string }[] = [
  { name: "Azul-marinho", hex: "#1f2a5c" },
  { name: "Vermelho corações", swatch: "radial-gradient(circle at 30% 35%, #f6d6dc 0 16%, transparent 17%), radial-gradient(circle at 70% 70%, #f6d6dc 0 14%, transparent 15%), #b3202f" },
  { name: "Off-white laços", swatch: "radial-gradient(circle at 35% 35%, #d9777a 0 16%, transparent 17%), radial-gradient(circle at 70% 70%, #d9777a 0 14%, transparent 15%), #f7ece4" },
  { name: "Azul bebê", hex: "#a9c8ea" },
  { name: "Xadrez vermelho", swatch: "repeating-linear-gradient(0deg, #b3202f 0 3px, transparent 3px 9px), repeating-linear-gradient(90deg, #b3202f 0 3px, #f4ece2 3px 9px)" },
  { name: "Amarelo poá", swatch: "radial-gradient(circle at 30% 30%, #8a6a3a 0 8%, transparent 9%), radial-gradient(circle at 70% 70%, #8a6a3a 0 8%, transparent 9%), #f3e3a3" },
  { name: "Branco", hex: "#f5f2ec" },
];

export const SEED_SIZES = ["P", "M", "G", "GG"];

export const SEED_PRODUCTS: SeedProduct[] = [
  {
    slug: "short-doll-renda-marinho",
    name: "Short Doll Renda Marinho",
    subtitle: "Alcinha · renda no decote e na barra",
    category: "pijamas",
    status: "active",
    price: 12990,
    featured: true,
    isNew: true,
    description:
      "Short doll azul-marinho com regata de alcinha, decote em V bordado em renda com lacinho e short com barra rendada. Clássico, delicado e confortável para dormir ou ficar em casa.",
    variants: v("Azul-marinho"),
    images: [{ crop: "dulce-marinho", color: "Azul-marinho", alt: "Modelo vestindo short doll azul-marinho com renda no decote e na barra", focalY: 30 }],
    internalNotes: DEMO_NOTE,
  },
  {
    slug: "pijama-dulce-coracao",
    name: "Pijama Dulce Coração",
    subtitle: "Regata canelada · short com babado",
    category: "pijamas",
    status: "active",
    price: 11990,
    featured: true,
    isNew: true,
    description:
      "Regata vermelha canelada de alcinha com short estampado de corações, cordão branco e barra com babado. Romântico na medida certa — e um ótimo presente.",
    variants: v("Vermelho corações"),
    images: [
      { crop: "coracao-frente", color: "Vermelho corações", alt: "Modelo vestindo pijama vermelho com short estampado de corações", focalY: 35 },
      { crop: "coracao-detalhe", color: "Vermelho corações", alt: "Detalhe da regata vermelha canelada de alcinha", focalY: 40 },
      { crop: "coracao-costas", color: "Vermelho corações", alt: "Costas do pijama vermelho com short de babado estampado de corações", focalY: 40 },
    ],
    internalNotes: DEMO_NOTE,
  },
  {
    slug: "short-doll-lacinhos",
    name: "Short Doll Lacinhos",
    subtitle: "Estampa de laços · decote em renda",
    category: "pijamas",
    status: "active",
    price: 11990,
    featured: true,
    description:
      "Short doll off-white com estampa de lacinhos rosados, regata com decote em V e renda rosé. Leve, fresquinho e feminino.",
    variants: v("Off-white laços"),
    images: [{ crop: "lacinhos", color: "Off-white laços", alt: "Modelo vestindo short doll off-white com estampa de laços rosados", focalY: 35 }],
    internalNotes: DEMO_NOTE,
  },
  {
    slug: "short-doll-azul-bebe",
    name: "Short Doll Azul Bebê",
    subtitle: "Cropped de alcinha · short floral",
    category: "amigo-secreto",
    status: "active",
    price: 9990,
    isNew: true,
    description:
      "Cropped azul bebê de alcinha com short branco de florzinhas e barra em vivo azul. Um presente fofo e certeiro para o amigo secreto.",
    variants: v("Azul bebê"),
    images: [{ crop: "amigo-azul", color: "Azul bebê", alt: "Modelo vestindo cropped azul bebê e short branco floral", focalY: 35 }],
    internalNotes: DEMO_NOTE,
  },
  {
    slug: "pijama-xadrez-lacos",
    name: "Pijama Xadrez Laços",
    subtitle: "Camiseta estampada · short xadrez",
    category: "amigo-secreto",
    status: "active",
    price: 10990,
    featured: true,
    isNew: true,
    description:
      "Camiseta off-white com estampa de laços e short xadrez vermelho com cordão. Confortável e cheio de charme natalino.",
    variants: v("Xadrez vermelho"),
    images: [{ crop: "xadrez", color: "Xadrez vermelho", alt: "Modelo vestindo camiseta off-white com laços e short xadrez vermelho", focalY: 35 }],
    internalNotes: DEMO_NOTE,
  },
  {
    slug: "retro-amarelo",
    name: "Retrô Amarelo",
    subtitle: "Alcinha poá · para noites doces",
    category: "amigo-secreto",
    status: "active",
    price: 9990,
    isNew: true,
    description:
      "Short doll amarelo-claro com poá marrom, regata de alcinha com lacinho e short com elástico. Para noites doces e manhãs sem pressa.",
    variants: v("Amarelo poá"),
    images: [{ crop: "amarelo-alcinha", color: "Amarelo poá", alt: "Modelo vestindo short doll amarelo poá de alcinha", focalY: 30 }],
    internalNotes: DEMO_NOTE,
  },
  {
    slug: "regata-poa-amarela",
    name: "Short Doll Regata Poá",
    subtitle: "Regata decote V · amarelo",
    category: "amigo-secreto",
    status: "active",
    price: 9990,
    description: "Short doll amarelo com poá delicado, regata com decote em V e short soltinho. Simples, macio e fácil de presentear.",
    variants: v("Amarelo poá"),
    images: [{ crop: "amarelo-regata", color: "Amarelo poá", alt: "Modelo vestindo short doll amarelo poá com regata decote V", focalY: 30 }],
    internalNotes: DEMO_NOTE,
  },
  {
    slug: "conjunto-delicado-e-romantico",
    name: "Conjunto Delicado e Romântico",
    subtitle: "Renda branca · pingente de coração",
    category: "lingerie",
    status: "active",
    price: 13990,
    featured: true,
    description:
      "Sutiã com aro em tule e bordado branco em ondas, alças reguláveis, lacinho e pingente dourado de coração. Delicado, romântico e com sustentação.",
    variants: v("Branco", ["P", "M", "G"]),
    images: [
      { crop: "renda-branca-sentada", color: "Branco", alt: "Modelo vestindo sutiã branco de renda bordada", focalY: 30 },
      { crop: "renda-branca", color: "Branco", alt: "Modelo vestindo conjunto de lingerie branco com bordado em ondas", focalY: 30 },
      { crop: "renda-branca-detalhe", color: "Branco", alt: "Detalhe do bordado e do pingente de coração do sutiã branco", focalY: 45 },
    ],
    internalNotes: DEMO_NOTE,
  },
];
