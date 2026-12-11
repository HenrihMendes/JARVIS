/**
 * Recortes das capturas de tela do Instagram @solferreira_snp enviadas para a demonstração.
 * Coordenadas medidas na captura reduzida (923 px de largura) e convertidas para o arquivo
 * original (1179 px). Cada recorte evita a interface do Instagram (contador "1/5", ícone de som)
 * e textos aplicados sobre a foto ("Amigo Secreto").
 *
 * As fotos publicadas pela loja são marcadas como "Conteúdo de IA" ou são material de divulgação
 * de fornecedor: servem para a apresentação, mas devem ser trocadas por fotos próprias.
 */
import type { Crop } from "../../crops";

const K = 1179 / 923;
const c = (out: string, n: number, left: number, top: number, right: number, bottom: number): Crop => ({
  out,
  src: `ig-${n}.png`,
  left: Math.round(left * K),
  top: Math.round(top * K),
  width: Math.round((right - left) * K),
  height: Math.round((bottom - top) * K),
});

export const CROPS: Crop[] = [
  c("logo-selo", 6079, 158, 586, 766, 1194),
  c("dulce-marinho", 6081, 0, 462, 923, 1606),
  c("coracao-frente", 6082, 0, 556, 923, 1582),
  c("coracao-detalhe", 6083, 0, 556, 923, 1582),
  c("coracao-costas", 6084, 0, 556, 923, 1582),
  c("lacinhos", 6085, 0, 517, 923, 1664),
  c("amigo-azul", 6086, 20, 580, 598, 1726),
  c("xadrez", 6087, 0, 528, 540, 1676),
  c("amarelo-regata", 6088, 120, 440, 592, 1658),
  c("amarelo-alcinha", 6090, 338, 700, 923, 1710),
  c("renda-branca", 6091, 0, 432, 800, 1655),
  c("renda-branca-sentada", 6092, 0, 418, 923, 1676),
  c("renda-branca-detalhe", 6093, 0, 446, 923, 1668),
];
