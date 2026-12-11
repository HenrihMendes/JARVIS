import type { CSSProperties } from "react";
import { brand } from "@/brand";

/**
 * Logotipo da marca ativa.
 * - Marcas com logo vetorizada ("svg"): máscara CSS para herdar a cor do texto mantendo o SVG em cache.
 *   "full-small" é a versão afinada para tamanhos pequenos (abre o interior de "a", "o", "s").
 * - Marcas sem vetor ainda ("text"): composição tipográfica com as fontes do site.
 */
export function Logo({
  variant = "word",
  className = "",
  style,
  title = brand.name,
}: {
  variant?: "full" | "word" | "full-small";
  className?: string;
  style?: CSSProperties;
  title?: string;
}) {
  const logo = brand.logo;
  if (logo.kind === "text") {
    return (
      <span role="img" aria-label={title} className={`logo-text inline-flex flex-col items-center justify-center leading-none ${className}`} style={style}>
        <span className="logo-text-kicker" aria-hidden="true">{logo.kicker}</span>
        <span className="logo-text-word" aria-hidden="true">{logo.word}</span>
      </span>
    );
  }
  const url = `url(${logo.base}${variant}.svg)`;
  return (
    <span
      role="img"
      aria-label={title}
      className={`inline-block bg-current ${className}`}
      style={{
        aspectRatio: logo.ratios[variant],
        WebkitMaskImage: url,
        maskImage: url,
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskSize: "contain",
        maskSize: "contain",
        ...style,
      }}
    />
  );
}

export function Monogram({ className = "", title }: { className?: string; title?: string }) {
  const m = brand.monogram;
  return (
    <svg viewBox={m.viewBox} className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <path d={m.d} fill="currentColor" fillRule={m.fillRule} />
    </svg>
  );
}
