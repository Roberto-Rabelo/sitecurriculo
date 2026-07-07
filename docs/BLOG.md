# Blog — guia de mídia e configuração

## Escrever artigos em Markdown

Crie arquivos em `content/blog/` com frontmatter YAML:

```yaml
---
slug: meu-artigo
title: Título do artigo
date: 2026-07-07
lang: pt
tags: [angular, carreira]
cover: https://exemplo.com/capa.jpg
audio: https://cdn.exemplo.com/episodio.mp3
video: https://www.youtube.com/watch?v=VIDEO_ID
excerpt: Resumo curto para listagem e redes sociais
published: true
---
```

Depois rode:

```bash
npm run build:blog
```

## Escrever no Notion (opcional)

1. Crie um database com campos: Title, Slug, Status, Lang, Date, Tags, Cover, Audio URL, Video URL, Excerpt.
2. Configure secrets no GitHub: `NOTION_TOKEN`, `NOTION_DATABASE_ID`.
3. O workflow de deploy executa `npm run sync:notion` antes do build.

## Áudio e vídeo (CDN)

Evite commitar arquivos grandes no repositório.

| Tipo | Recomendação |
|------|--------------|
| Vídeo | YouTube ou Vimeo (URL no campo `video`) |
| Áudio | Supabase Storage, Cloudinary, ou GitHub Releases |
| Capa | Unsplash, Cloudinary, ou `src/assets/blog/` para imagens pequenas |

O site renderiza:
- `<iframe>` para vídeo (YouTube convertido automaticamente para embed)
- `<audio controls>` para áudio

## Comentários (Giscus)

1. Ative **Discussions** no repositório GitHub.
2. Instale [giscus.app](https://giscus.app) e copie `repoId` e `categoryId`.
3. Preencha em `src/environments/environment.prod.ts`.

## Curtidas e visualizações (Supabase)

1. Crie projeto em [supabase.com](https://supabase.com).
2. Execute `supabase/schema.sql` no SQL Editor.
3. Copie `Project URL` e `anon public key` para `environment.prod.ts`.
4. Views têm rate limit de 30 minutos por visitante (via `visitor_hash` no browser).

## Distribuição

O build gera automaticamente:
- `public/rss.xml` — feed RSS
- `public/sitemap.xml` — sitemap para Search Console
- `src/assets/blog/posts.json` — dados consumidos pelo Angular

## Build completo

```bash
npm run build:blog
npm run build
```

No CI (GitHub Actions), isso já roda automaticamente antes do deploy.
