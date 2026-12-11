/** Ícones e imagem de compartilhamento da Lojinha da Girassol: npx tsx scripts/generate-brand-assets-girassol.ts */
import sharp from "sharp";
import { mkdirSync, writeFileSync } from "node:fs";
import { SUNFLOWER } from "../src/brand/sunflower";
import { CROPS } from "../seed/brands/girassol/crops";

const OUT = "public/brand/girassol";
const PAPER = "#fbf6ec";
const HONEY = "#b8862b";
mkdirSync(OUT, { recursive: true });

const flower = (size: number, bg: string, fg: string, radius = 0, pad = 0.08) => {
  const inner = size * (1 - pad * 2);
  const off = size * pad;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" rx="${radius}" fill="${bg}"/><svg x="${off}" y="${off}" width="${inner}" height="${inner}" viewBox="${SUNFLOWER.viewBox}"><path fill="${fg}" fill-rule="evenodd" d="${SUNFLOWER.d}"/></svg></svg>`;
};

/** Selo redondo original da loja (recorte da foto de perfil). */
async function seal(size: number) {
  const c = CROPS.find((x) => x.out === "logo-selo")!;
  const img = await sharp(`seed/brands/girassol/originals/${c.src}`).extract(c).resize(size, size).toBuffer();
  const mask = Buffer.from(`<svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2 - 1}" fill="#fff"/></svg>`);
  return sharp(img).composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
}

async function main() {
  writeFileSync(`${OUT}/icon.svg`, flower(64, PAPER, HONEY, 14, 0.06));
  for (const [file, size] of [["apple-icon.png", 180], ["icon-192.png", 192], ["icon-512.png", 512]] as const) {
    const s = await seal(Math.round(size * 0.92));
    await sharp({ create: { width: size, height: size, channels: 4, background: PAPER } })
      .composite([{ input: s, gravity: "center" }])
      .png()
      .toFile(`${OUT}/${file}`);
  }
  // Compartilhamento 1200×630: foto à esquerda, selo da marca à direita sobre creme.
  const photoCrop = CROPS.find((x) => x.out === "lacinhos")!;
  const photo = await sharp(`seed/brands/girassol/originals/${photoCrop.src}`).extract(photoCrop).resize(560, 630, { fit: "cover", position: "top" }).toBuffer();
  const s = await seal(380);
  const line = Buffer.from(`<svg width="640" height="630"><line x1="280" y1="560" x2="360" y2="560" stroke="${HONEY}" stroke-width="2"/></svg>`);
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: PAPER } })
    .composite([
      { input: photo, left: 0, top: 0 },
      { input: s, left: 560 + 130, top: 100 },
      { input: line, left: 560, top: 0 },
    ])
    .jpeg({ quality: 88 })
    .toFile(`${OUT}/og.jpg`);
  console.log("ok");
}
main();
