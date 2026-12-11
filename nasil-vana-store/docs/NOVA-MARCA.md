# Uma loja nova a partir deste código

O mesmo código atende várias marcas. A variável **`BRAND`** escolhe a marca no build:

| BRAND | Loja |
| --- | --- |
| *(vazio)* ou `nasilvana` | Nasil Vana Store |
| `girassol` | Lojinha da Girassol (versão de apresentação) |

## O que fica onde

- `src/brand/index.ts`: nome, textos da home, SEO, logotipo, símbolo, ícones e cor do navegador. Também traz `demo: true`, que mostra o aviso "versão de apresentação" e **desliga o pagamento**, mesmo que exista uma credencial do Mercado Pago.
- `src/app/globals.css`: paleta da marca em `:root[data-brand="..."]`.
- `seed/brands/<marca>/`: fotos originais, recortes (`crops.ts`) e catálogo inicial (`catalog.ts`).
- `seed/brand-seed.ts`: banners da home, frete inicial e frase da marca.
- `public/brand/<marca>/`: ícones e imagem de compartilhamento. Para gerá-los, rode `npx tsx scripts/generate-brand-assets-<marca>.ts`.
- `scripts/preview-crops.mts <marca> saida.jpg`: gera uma folha de contato para conferir os recortes.

Dados comerciais (WhatsApp, CNPJ, endereço, preços e frete) **não** ficam no código: são cadastrados no painel de cada loja.

## Publicar a marca na Netlify (um site e um banco por cliente)

1. No **Neon**, crie um projeto novo e copie a *connection string* (pooled, com `sslmode=require`).
2. Na **Netlify**, vá em *Add new site* → *Import an existing project* e escolha o mesmo repositório e o mesmo branch. O `netlify.toml` da raiz já aponta a pasta.
3. Em *Environment variables*, cadastre:
   - `BRAND` = `girassol`
   - `DATABASE_URL` = a connection string do passo 1
   - `ADMIN_EMAIL` e `ADMIN_PASSWORD` (com 12 caracteres ou mais): login do painel, com troca de senha obrigatória no primeiro acesso
4. Faça o deploy. O build cria as tabelas, as fotos, o catálogo e a conta do painel.

Atenção: cada push no branch publica **todos** os sites ligados a ele, e cada um gasta créditos da Netlify.

## Sair da versão de apresentação

Troque `demo: true` por `false` na marca e confirme no painel preços, estoque, tamanhos, frete e dados da loja. Depois cadastre as variáveis do Mercado Pago (veja PAGAMENTOS.md).
