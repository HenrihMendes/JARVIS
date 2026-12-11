/** Gera uma folha de contato dos recortes de uma marca: tsx scripts/preview-crops.ts <marca> <saida.jpg> */
import sharp from "sharp";
const brand = process.argv[2];
const out = process.argv[3];
const { CROPS } = await import(`../seed/brands/${brand}/crops.ts`);
const tiles = await Promise.all(
  CROPS.map(async (c: { src: string; left: number; top: number; width: number; height: number }) =>
    sharp(`seed/brands/${brand}/originals/${c.src}`).extract(c).resize(300, 420, { fit: "contain", background: "#222" }).jpeg().toBuffer(),
  ),
);
const cols = 5;
const rows = Math.ceil(tiles.length / cols);
await sharp({ create: { width: cols * 310, height: rows * 430, channels: 3, background: "#000" } })
  .composite(tiles.map((input, i) => ({ input, left: (i % cols) * 310, top: Math.floor(i / cols) * 430 })))
  .jpeg()
  .toFile(out);
