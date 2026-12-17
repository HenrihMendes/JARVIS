// Converte as letras de "LETREIRO" da fonte Anton em contornos (para o letreiro 3D).
import opentype from "opentype.js";
import { readFileSync, writeFileSync } from "node:fs";
const buf = readFileSync("node_modules/@fontsource/anton/files/anton-latin-400-normal.woff");
const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
const word = "LETREIRO";
const out = { unitsPerEm: font.unitsPerEm, ascender: font.ascender, letters: [] };
let x = 0;
for (const ch of word) {
  const g = font.charToGlyph(ch);
  const p = g.getPath(0, 0, font.unitsPerEm);
  out.letters.push({
    ch, x,
    adv: g.advanceWidth,
    cmds: p.commands.map((c) => [c.type, ...["x1", "y1", "x2", "y2", "x", "y"].filter((k) => k in c).map((k) => Math.round(c[k]))]),
  });
  x += g.advanceWidth + 40;
}
out.width = x - 40;
writeFileSync("src/glyphs.json", JSON.stringify(out));
console.log("ok", out.width, out.unitsPerEm, JSON.stringify(out).length, "bytes");
