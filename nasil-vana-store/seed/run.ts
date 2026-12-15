/**
 * Popula o banco com o catálogo inicial e os conteúdos-modelo.
 *
 *   npm run db:seed            → só executa se o banco estiver vazio
 *   npm run db:seed -- --reset → APAGA catálogo, conteúdos e pedidos e recria (apenas desenvolvimento)
 *
 * As fotos do catálogo inicial são geradas em public/media/... a cada build (arquivos estáticos
 * servidos pela CDN, com nomes fixos "seed-..."), então funcionam em qualquer hospedagem.
 * Se ADMIN_EMAIL e ADMIN_PASSWORD estiverem definidas e não houver usuário no painel,
 * cria a conta da proprietária (troca de senha obrigatória no 1º acesso).
 */
import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { hashPassword } from "../src/lib/auth/password";
import { sql as dsql } from "drizzle-orm";
import { createDb } from "../src/db/client";
import * as s from "../src/db/schema";
import { processAndStoreImage, type ProcessedImage } from "../src/lib/images";
import { editorialGrade } from "./grade";
import { SEED, type Collection } from "./brand-seed";
import type { SeedProduct } from "./catalog";
import { brand } from "../src/brand";
import { FAQ_TEMPLATES, PAGE_TEMPLATES, SIZE_GUIDE_PAGE } from "./pages";

const reset = process.argv.includes("--reset");
const CROPS = SEED.crops.filter((c) => !SEED.skipMedia?.includes(c.out));
const SEED_PRODUCTS = SEED.products;

/** Grava as variações da foto em public/media/<chave>/ (servidas como arquivos estáticos). */
const writePublic = async (key: string, body: Buffer) => {
  const file = path.join("public", "media", key);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, body);
};

async function buildSeedImages() {
  const out = new Map<string, ProcessedImage>();
  for (const c of CROPS) {
    const buf = await sharp(`${SEED.originalsDir}/${c.src}`)
      .extract({ left: c.left, top: c.top, width: c.width, height: c.height })
      .png()
      .toBuffer();
    out.set(c.out, await processAndStoreImage(await editorialGrade(buf), {
      minSize: 150,
      key: `media/seed-${c.out}`,
      // Com S3/R2 as fotos vão para o bucket; nos demais casos viram arquivos estáticos do site
      write: process.env.STORAGE_DRIVER === "s3" ? undefined : writePublic,
    }));
    process.stdout.write(".");
  }
  console.log(`\n${CROPS.length} fotos do catálogo inicial geradas em public/media`);
  return out;
}

async function ensureOwner(db: ReturnType<typeof createDb>["db"]) {
  await resetOwnerPassword(db);
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) return;
  const [{ n }] = await db.select({ n: dsql<number>`count(*)::int` }).from(s.adminUsers);
  if (n > 0) return;
  if (password.length < 12) throw new Error("ADMIN_PASSWORD precisa ter pelo menos 12 caracteres.");
  await db.insert(s.adminUsers).values({ email, name: "Proprietária", role: "owner", passwordHash: await hashPassword(password), mustChangePassword: true });
  console.log(`Conta do painel criada para ${email} (troca de senha obrigatória no 1º acesso).`);
}

/**
 * Recuperação de acesso: com ADMIN_RESET_PASSWORD definida (temporariamente, no painel da hospedagem),
 * o build redefine a senha da conta ADMIN_EMAIL (ou cria a conta, se não existir), exige troca no
 * próximo acesso e libera bloqueios de tentativas. Apague a variável logo depois do deploy.
 */
async function resetOwnerPassword(db: ReturnType<typeof createDb>["db"]) {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_RESET_PASSWORD;
  if (!email || !password) return;
  if (password.length < 12) throw new Error("ADMIN_RESET_PASSWORD precisa ter pelo menos 12 caracteres.");
  const passwordHash = await hashPassword(password);
  const updated = await db
    .update(s.adminUsers)
    .set({ passwordHash, mustChangePassword: true, active: true })
    .where(dsql`lower(${s.adminUsers.email}) = ${email}`)
    .returning({ id: s.adminUsers.id });
  if (!updated.length) {
    await db.insert(s.adminUsers).values({ email, name: "Proprietária", role: "owner", passwordHash, mustChangePassword: true });
  }
  await db.delete(s.rateLimits);
  console.log(`Senha do painel redefinida para ${email.replace(/^(.{3}).*@/, "$1…@")} (${updated.length ? "conta existente" : "conta criada"}).`);
}

async function main() {
  const { db, sql } = createDb();
  try {
    const images = await buildSeedImages();
    await ensureOwner(db);
    const [{ count }] = await db.select({ count: dsql<number>`count(*)::int` }).from(s.products);
    if (count > 0 && !reset) {
      console.log("Banco já possui produtos: catálogo mantido.");
      await applyCollections(db, images);
      return;
    }
    if (reset) {
      if (process.env.NODE_ENV === "production") throw new Error("--reset bloqueado em produção");
      console.log("Limpando dados…");
      await sql`TRUNCATE order_events, order_items, payments, orders, cart_items, carts, product_images, product_variants, products, categories, colors, sizes, banners, media, pages, faqs, shipping_methods, coupons, settings, webhook_events RESTART IDENTITY CASCADE`;
    }

    /* Imagens -------------------------------------------------------------- */
    const mediaByCrop = new Map<string, string>();
    const altByCrop = new Map<string, { alt: string; focalY?: number }>();
    for (const p of SEED_PRODUCTS) for (const i of p.images) altByCrop.set(i.crop, { alt: i.alt, focalY: i.focalY });
    for (const c of CROPS) {
      const meta = altByCrop.get(c.out);
      const [row] = await db
        .insert(s.media)
        .values({ ...images.get(c.out)!, alt: meta?.alt ?? c.out, focalY: meta?.focalY ?? 30, originalName: `${c.out}.png` })
        .returning({ id: s.media.id });
      mediaByCrop.set(c.out, row.id);
    }

    /* Taxonomia ------------------------------------------------------------ */
    const cats = await db
      .insert(s.categories)
      .values(SEED.categories.map((c, i) => ({ ...c, sortOrder: i })))
      .returning();
    const catBySlug = new Map(cats.map((c) => [c.slug, c.id]));

    const cols = await db
      .insert(s.colors)
      .values(SEED.colors.map((c, i) => ({ name: c.name, hex: c.hex ?? null, swatch: c.swatch ?? null, sortOrder: i })))
      .returning();
    const colorByName = new Map(cols.map((c) => [c.name, c.id]));

    const szs = await db.insert(s.sizes).values(SEED.sizes.map((label, i) => ({ label, sortOrder: i }))).returning();
    const sizeByLabel = new Map(szs.map((z) => [z.label, z.id]));

    /* Produtos ------------------------------------------------------------- */
    let order = 0;
    for (const p of SEED_PRODUCTS) {
      const [prod] = await db
        .insert(s.products)
        .values({
          slug: p.slug,
          name: p.name,
          subtitle: p.subtitle,
          description: p.description,
          composition: p.composition,
          fitNotes: p.fitNotes,
          status: p.status,
          categoryId: catBySlug.get(p.category)!,
          priceCents: p.price ?? null,
          featured: p.featured ?? false,
          isNew: p.isNew ?? false,
          imageNotice: "Imagens de divulgação. Cores e detalhes podem variar levemente em relação à peça.",
          internalNotes: p.internalNotes,
          brand: brand.name,
          sortOrder: order++,
          publishedAt: p.status === "active" ? new Date() : null,
        })
        .returning({ id: s.products.id });

      await db.insert(s.productImages).values(
        p.images.map((img, i) => ({
          productId: prod.id,
          mediaId: mediaByCrop.get(img.crop)!,
          colorId: img.color ? colorByName.get(img.color)! : null,
          sortOrder: i,
        })),
      );

      if (p.variants.length) {
        await db.insert(s.productVariants).values(
          p.variants.map((v, i) => ({
            productId: prod.id,
            colorId: v.color ? colorByName.get(v.color)! : null,
            sizeId: v.size ? sizeByLabel.get(v.size)! : null,
            sku: `${brand.skuPrefix}-${p.slug.split("-").map((w) => w[0]).join("").toUpperCase()}-${String(order).padStart(2, "0")}${i + 1}`,
            // Pôster não informa quantidade: 1 un. por variação anunciada. Rascunhos ficam com 0.
            stock: p.status === "active" ? (v.stock ?? 1) : 0,
          })),
        );
      }
    }
    console.log(`${SEED_PRODUCTS.length} produtos cadastrados`);

    /* Banners --------------------------------------------------------------- */
    await db.insert(s.banners).values(
      SEED.banners.map((b, i) => ({
        placement: b.placement,
        eyebrow: b.eyebrow,
        title: b.title,
        subtitle: b.subtitle,
        ctaLabel: b.ctaLabel,
        ctaHref: b.ctaHref,
        mediaId: mediaByCrop.get(b.media)!,
        secondaryMediaId: mediaByCrop.get(b.secondary)!,
        sortOrder: b.placement === "hero" ? 0 : i - 1,
      })),
    );

    /* Páginas e FAQ -------------------------------------------------------- */
    await db.insert(s.pages).values([...PAGE_TEMPLATES, SIZE_GUIDE_PAGE]);
    await db.insert(s.faqs).values(FAQ_TEMPLATES.map((f, i) => ({ ...f, sortOrder: i })));

    /* Frete (INATIVO até a proprietária configurar preços e endereço) ------- */
    await db.insert(s.shippingMethods).values(
      SEED.shipping.map((m, i) => ({
        name: m.name,
        description: m.description,
        type: m.type,
        priceCents: m.priceCents ?? 0,
        cepRanges: m.cepRanges ?? null,
        eta: m.eta,
        active: SEED.shippingActive,
        sortOrder: i,
      })),
    );

    /* Configurações ---------------------------------------------------------- */
    await db
      .insert(s.settings)
      .values([
        { key: "store", value: { name: brand.name, addressCity: brand.city, addressState: brand.state, tagline: SEED.tagline } },
        { key: "commerce", value: {} },
        { key: "seo", value: {} },
        { key: "announcement", value: { enabled: false } },
      ])
      .onConflictDoNothing();

    await applyCollections(db, images);
    console.log("Seed concluído.");
    const drafts = SEED_PRODUCTS.filter((p) => p.status !== "active").map((p) => `  - ${p.name} (${p.status})`);
    console.log(`\nProdutos que precisam de informação antes de publicar:\n${drafts.join("\n")}`);
    if (!SEED.shippingActive) console.log("\nFrete está DESATIVADO até você configurar valores em Painel → Frete.");
  } finally {
    await sql.end();
  }
}

type Db = ReturnType<typeof createDb>["db"];
const COLLECTIONS_KEY = "seed_collections";

/**
 * Cadastra as coleções novas que ainda não entraram neste banco. Cada coleção é aplicada
 * uma única vez (registro em settings), então produtos apagados ou editados no painel
 * não voltam nos próximos builds.
 */
async function applyCollections(db: Db, images: Map<string, ProcessedImage>) {
  if (!SEED.collections.length) return;
  const [row] = await db.select().from(s.settings).where(dsql`${s.settings.key} = ${COLLECTIONS_KEY}`);
  const applied = new Set<string>(((row?.value as { applied?: string[] } | undefined)?.applied) ?? []);
  for (const col of SEED.collections) {
    if (applied.has(col.key)) continue;
    await db.transaction(async (tx) => {
      await insertCollection(tx as unknown as Db, col, images);
      await col.apply?.(tx as unknown as Db);
      applied.add(col.key);
      await tx
        .insert(s.settings)
        .values({ key: COLLECTIONS_KEY, value: { applied: [...applied] } })
        .onConflictDoUpdate({ target: s.settings.key, set: { value: { applied: [...applied] } } });
    });
    console.log(`Coleção "${col.key}" cadastrada (${col.products.length} produtos).`);
  }
}

async function insertCollection(db: Db, col: Collection, images: Map<string, ProcessedImage>) {
  // Mídia (pode já existir se o banco foi criado do zero neste mesmo build)
  const alt = new Map<string, { alt: string; focalY?: number }>();
  for (const p of col.products) for (const i of p.images) alt.set(i.crop, { alt: i.alt, focalY: i.focalY });
  const mediaByCrop = new Map<string, string>();
  for (const c of col.crops) {
    const img = images.get(c.out)!;
    const meta = alt.get(c.out);
    await db
      .insert(s.media)
      .values({ ...img, alt: meta?.alt ?? c.out, focalY: meta?.focalY ?? 30, originalName: `${c.out}.png` })
      .onConflictDoNothing({ target: s.media.key });
    const [m] = await db.select({ id: s.media.id }).from(s.media).where(dsql`${s.media.key} = ${img.key}`);
    mediaByCrop.set(c.out, m.id);
  }

  // Cores e tamanhos que faltarem
  const allColors = await db.select().from(s.colors);
  let nextColor = allColors.length;
  for (const c of col.colors) {
    if (allColors.some((x) => x.name === c.name)) continue;
    await db.insert(s.colors).values({ name: c.name, hex: c.hex ?? null, swatch: c.swatch ?? null, sortOrder: nextColor++ }).onConflictDoNothing();
  }
  const colorByName = new Map((await db.select().from(s.colors)).map((c) => [c.name, c.id]));
  const neededSizes = new Set(col.products.flatMap((p) => p.variants.map((v) => v.size).filter(Boolean) as string[]));
  const existingSizes = await db.select().from(s.sizes);
  let nextSize = existingSizes.length;
  for (const label of neededSizes) {
    if (!existingSizes.some((z) => z.label === label)) await db.insert(s.sizes).values({ label, sortOrder: nextSize++ }).onConflictDoNothing();
  }
  const sizeByLabel = new Map((await db.select().from(s.sizes)).map((z) => [z.label, z.id]));
  const catBySlug = new Map((await db.select().from(s.categories)).map((c) => [c.slug, c.id]));

  // Produtos novos aparecem primeiro na vitrine
  const [{ min }] = await db.select({ min: dsql<number>`coalesce(min(${s.products.sortOrder}), 0)::int` }).from(s.products);
  let order = min - col.products.length;
  const tag = col.key.replace(/[^a-z0-9]/gi, "").toUpperCase();
  for (const p of col.products as SeedProduct[]) {
    const [exists] = await db.select({ id: s.products.id }).from(s.products).where(dsql`${s.products.slug} = ${p.slug}`);
    if (exists) continue;
    const categoryId = catBySlug.get(p.category);
    if (!categoryId) throw new Error(`Categoria "${p.category}" não existe no banco.`);
    const [prod] = await db
      .insert(s.products)
      .values({
        slug: p.slug,
        name: p.name,
        subtitle: p.subtitle,
        description: p.description,
        composition: p.composition,
        fitNotes: p.fitNotes,
        status: p.status,
        categoryId,
        priceCents: p.price ?? null,
        featured: p.featured ?? false,
        isNew: p.isNew ?? false,
        imageNotice: "Imagens de divulgação. Cores e detalhes podem variar levemente em relação à peça.",
        internalNotes: p.internalNotes,
        brand: brand.name,
        sortOrder: order++,
        publishedAt: p.status === "active" ? new Date() : null,
      })
      .returning({ id: s.products.id });
    await db.insert(s.productImages).values(
      p.images.map((img, i) => ({
        productId: prod.id,
        mediaId: mediaByCrop.get(img.crop)!,
        colorId: img.color ? colorByName.get(img.color)! : null,
        sortOrder: i,
      })),
    );
    const initials = p.slug.split("-").map((w) => w[0]).join("").toUpperCase();
    if (p.variants.length) {
      await db.insert(s.productVariants).values(
        p.variants.map((v, i) => ({
          productId: prod.id,
          colorId: v.color ? colorByName.get(v.color)! : null,
          sizeId: v.size ? sizeByLabel.get(v.size)! : null,
          sku: `${brand.skuPrefix}-${tag}-${initials}-${String(i + 1).padStart(2, "0")}`,
          stock: p.status === "active" ? (v.stock ?? 1) : 0,
        })),
      );
    }
  }
  // Banners da coleção entram na frente dos atuais
  if (col.banners?.length) {
    const [{ minB }] = await db.select({ minB: dsql<number>`coalesce(min(${s.banners.sortOrder}), 0)::int` }).from(s.banners);
    await db.insert(s.banners).values(
      col.banners.map((b) => ({
        placement: b.placement,
        eyebrow: b.eyebrow,
        title: b.title,
        subtitle: b.subtitle,
        ctaLabel: b.ctaLabel,
        ctaHref: b.ctaHref,
        mediaId: mediaByCrop.get(b.media)!,
        secondaryMediaId: mediaByCrop.get(b.secondary)!,
        sortOrder: minB - 1,
      })),
    );
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
