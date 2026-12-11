import { createHash } from "node:crypto";
import { z } from "zod";
import { brand } from "@/brand";

/** Rodando na Netlify? (NETLIFY no build; IS_NETLIFY é embutido pelo next.config nas funções) */
export const onNetlify = process.env.NETLIFY === "true" || process.env.IS_NETLIFY === "1";


/**
 * Variáveis de ambiente validadas na inicialização.
 * Segredos ficam APENAS em variáveis de ambiente — nunca no código ou no banco.
 */
const bool = z
  .enum(["true", "false", "1", "0", ""])
  .optional()
  .transform((v) => v === "true" || v === "1");

const schema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL é obrigatória"),
  DATABASE_POOL_MAX: z.coerce.number().int().min(1).max(50).default(onNetlify ? 3 : 10),
  DATABASE_SSL: bool,
  DATABASE_PREPARE: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => (v ? v !== "false" : !onNetlify)),

  /** URL pública do site, sem barra final. Ex.: https://www.nasilvanastore.com.br */
  SITE_URL: z.string().url().default("http://localhost:3000"),

  /** Segredo para HMAC interno (hash de IP, tokens). Mínimo 32 caracteres. */
  APP_SECRET: z.string().min(32, "APP_SECRET deve ter pelo menos 32 caracteres"),

  /* Mercado Pago */
  MP_ACCESS_TOKEN: z.string().optional(),
  MP_WEBHOOK_SECRET: z.string().optional(),
  MP_API_BASE: z.string().url().default("https://api.mercadopago.com"),
  /** Tolerância (s) do timestamp da assinatura do webhook. 0 = desativado. */
  MP_WEBHOOK_TOLERANCE_SECONDS: z.coerce.number().int().min(0).default(0),

  /* Armazenamento de imagens */
  STORAGE_DRIVER: z.enum(["local", "s3", "netlify-blobs"]).default(onNetlify ? "netlify-blobs" : "local"),
  STORAGE_LOCAL_DIR: z.string().default("./storage"),
  S3_ENDPOINT: z.string().url().optional(),
  S3_REGION: z.string().default("auto"),
  S3_BUCKET: z.string().optional(),
  S3_ACCESS_KEY_ID: z.string().optional(),
  S3_SECRET_ACCESS_KEY: z.string().optional(),
  /** URL pública do bucket/CDN (ex.: https://cdn.seudominio.com.br) */
  S3_PUBLIC_URL: z.string().url().optional(),

  /* E-mail transacional (opcional) */
  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM: z.string().optional(),

  /* Tarefas agendadas */
  CRON_SECRET: z.string().min(24).optional(),

  /* CEP */
  VIACEP_BASE: z.string().url().default("https://viacep.com.br/ws"),
});

function load() {
  const raw: Record<string, string | undefined> = { ...process.env };
  // Netlify DB / Neon pela integração da Netlify
  raw.DATABASE_URL ||= process.env.NETLIFY_DATABASE_URL;
  // Endereço do site: na Netlify, a variável URL já vem preenchida
  raw.SITE_URL ||= process.env.URL;
  // Segredo interno derivado da credencial do banco quando não informado (Netlify)
  if (!raw.APP_SECRET && onNetlify && raw.DATABASE_URL) {
    raw.APP_SECRET = createHash("sha256").update(`nasil-app-secret:${raw.DATABASE_URL}`).digest("hex");
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`).join("\n");
    throw new Error(`Configuração inválida de ambiente:\n${issues}\nVeja .env.example`);
  }
  const e = parsed.data;
  if (e.NODE_ENV === "production" && e.SITE_URL.startsWith("http://") && !e.SITE_URL.includes("localhost")) {
    throw new Error("SITE_URL deve usar HTTPS em produção.");
  }
  return e;
}

export const env = load();

export const isProd = env.NODE_ENV === "production";
/** Em versão de apresentação (brand.demo) o pagamento fica sempre desligado, mesmo com credencial. */
export const paymentsConfigured = Boolean(env.MP_ACCESS_TOKEN) && !brand.demo;
export const webhookSecretConfigured = Boolean(env.MP_WEBHOOK_SECRET);
