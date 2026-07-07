---
slug: angular-static-blog-github-pages
title: Building a Static Blog with Angular on GitHub Pages
date: 2026-07-05
lang: en
tags: [angular, github-pages, blog]
cover: https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=1200&h=630&fit=crop
excerpt: How to add a markdown-driven blog section to an Angular portfolio while keeping free GitHub Pages hosting.
published: true
---

Static sites are a great fit for personal portfolios and technical blogs when you want low cost, version control, and predictable deployments.

## Architecture overview

- Write articles in Markdown with YAML frontmatter
- Generate `posts.json`, `rss.xml`, and `sitemap.xml` at build time
- Serve the Angular app from GitHub Pages

## Interactions without a traditional backend

Comments can use **Giscus** (GitHub Discussions). Likes and public view counters can use **Supabase** free tier with RPC functions and row-level security.

## Media strategy

Prefer external URLs for audio and video instead of committing large binary files to the repository. YouTube/Vimeo embeds and CDN-hosted MP3 files work well.

## Takeaway

You can ship a full-featured blog on GitHub Pages by combining static generation with a few lightweight external services.
