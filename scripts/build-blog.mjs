import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import { marked } from 'marked';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const contentDir = path.join(rootDir, 'content', 'blog');
const assetsDir = path.join(rootDir, 'src', 'assets', 'blog');
const publicDir = path.join(rootDir, 'public');

const siteUrl =
  process.env.SITE_URL?.replace(/\/$/, '') ||
  'https://roberto-rabelo.github.io/siterobertorabelo';
const baseHref = process.env.BASE_HREF || '/siterobertorabelo/';

marked.setOptions({
  gfm: true,
  breaks: false
});

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function normalizeDate(value) {
  if (!value) {
    return new Date().toISOString().slice(0, 10);
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return String(value).slice(0, 10);
  }

  return parsed.toISOString().slice(0, 10);
}

function estimateReadingTime(text) {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

function readMarkdownPosts() {
  if (!fs.existsSync(contentDir)) {
    return [];
  }

  return fs
    .readdirSync(contentDir)
    .filter(file => file.endsWith('.md'))
    .map(file => {
      const raw = fs.readFileSync(path.join(contentDir, file), 'utf8');
      const { data, content } = matter(raw);
      const published = data.published !== false;

      return {
        slug: String(data.slug || path.basename(file, '.md')),
        title: String(data.title || 'Sem título'),
        date: normalizeDate(data.date),
        lang: data.lang === 'en' ? 'en' : 'pt',
        tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
        cover: data.cover ? String(data.cover) : undefined,
        audio: data.audio ? String(data.audio) : undefined,
        video: data.video ? String(data.video) : undefined,
        excerpt: String(data.excerpt || content.slice(0, 160).trim()),
        published,
        readingTimeMinutes: estimateReadingTime(content),
        contentHtml: marked.parse(content)
      };
    })
    .filter(post => post.published)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

function buildPostsJson(posts) {
  ensureDir(assetsDir);
  const payload = {
    generatedAt: new Date().toISOString(),
    siteUrl,
    posts
  };
  fs.writeFileSync(path.join(assetsDir, 'posts.json'), JSON.stringify(payload, null, 2));
}

function buildRss(posts) {
  const items = posts
    .map(post => {
      const link = `${siteUrl}/blog/${post.slug}`;
      return `
    <item>
      <title><![CDATA[${post.title}]]></title>
      <link>${link}</link>
      <guid>${link}</guid>
      <pubDate>${new Date(post.date).toUTCString()}</pubDate>
      <description><![CDATA[${post.excerpt}]]></description>
    </item>`;
    })
    .join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Roberto Rabelo - Blog</title>
    <link>${siteUrl}/blog</link>
    <description>Artigos sobre tecnologia, carreira e desenvolvimento de software.</description>
    <language>pt-BR</language>${items}
  </channel>
</rss>`;
}

function buildSitemap(posts) {
  const urls = [
    { loc: `${siteUrl}/`, changefreq: 'monthly', priority: '1.0' },
    { loc: `${siteUrl}/blog`, changefreq: 'weekly', priority: '0.9' },
    ...posts.map(post => ({
      loc: `${siteUrl}/blog/${post.slug}`,
      changefreq: 'monthly',
      priority: '0.8',
      lastmod: post.date
    }))
  ];

  const body = urls
    .map(url => {
      const lastmod = url.lastmod ? `\n    <lastmod>${url.lastmod}</lastmod>` : '';
      return `  <url>
    <loc>${url.loc}</loc>${lastmod}
    <changefreq>${url.changefreq}</changefreq>
    <priority>${url.priority}</priority>
  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>`;
}

function buildPrerenderRoutes(posts) {
  const routes = ['/', '/blog', ...posts.map(post => `/blog/${post.slug}`)];
  fs.writeFileSync(path.join(rootDir, 'prerender-routes.txt'), routes.join('\n'));
}

function writePublicAssets(posts) {
  ensureDir(publicDir);
  fs.writeFileSync(path.join(publicDir, 'rss.xml'), buildRss(posts));
  fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), buildSitemap(posts));
}

function main() {
  const posts = readMarkdownPosts();
  buildPostsJson(posts);
  writePublicAssets(posts);
  buildPrerenderRoutes(posts);
  console.log(`Blog build complete: ${posts.length} posts`);
  console.log(`Site URL: ${siteUrl}`);
  console.log(`Base href: ${baseHref}`);
}

main();
