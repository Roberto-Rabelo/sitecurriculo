/**
 * Sync published Notion database pages to content/blog/*.md
 *
 * Required GitHub secrets:
 * - NOTION_TOKEN
 * - NOTION_DATABASE_ID
 *
 * Optional env:
 * - NOTION_SYNC_DRY_RUN=true (print only, do not write files)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Client } from '@notionhq/client';
import { NotionToMarkdown } from 'notion-to-md';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const contentDir = path.join(rootDir, 'content', 'blog');

const notionToken = process.env.NOTION_TOKEN;
const databaseId = process.env.NOTION_DATABASE_ID;
const dryRun = process.env.NOTION_SYNC_DRY_RUN === 'true';

function getText(property) {
  if (!property) return '';
  switch (property.type) {
    case 'title':
      return property.title.map(item => item.plain_text).join('');
    case 'rich_text':
      return property.rich_text.map(item => item.plain_text).join('');
    case 'select':
      return property.select?.name ?? '';
    case 'multi_select':
      return property.multi_select?.map(item => item.name) ?? [];
    case 'date':
      return property.date?.start ?? '';
    case 'url':
      return property.url ?? '';
    case 'checkbox':
      return property.checkbox;
    default:
      return '';
  }
}

function slugify(value) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function toFrontmatter(data) {
  const lines = ['---'];
  for (const [key, value] of Object.entries(data)) {
    if (Array.isArray(value)) {
      lines.push(`${key}: [${value.map(item => JSON.stringify(item)).join(', ')}]`);
    } else if (typeof value === 'boolean') {
      lines.push(`${key}: ${value}`);
    } else {
      lines.push(`${key}: ${JSON.stringify(String(value))}`);
    }
  }
  lines.push('---', '');
  return lines.join('\n');
}

async function main() {
  if (!notionToken || !databaseId) {
    console.log('Notion sync skipped: NOTION_TOKEN or NOTION_DATABASE_ID not set.');
    return;
  }

  const notion = new Client({ auth: notionToken });
  const n2m = new NotionToMarkdown({ notionClient: notion });

  const response = await notion.databases.query({
    database_id: databaseId,
    filter: {
      property: 'Status',
      select: { equals: 'Publicado' }
    }
  });

  fs.mkdirSync(contentDir, { recursive: true });
  let synced = 0;

  for (const page of response.results) {
    if (!('properties' in page)) continue;

    const props = page.properties;
    const title = getText(props.Title ?? props.Nome ?? props.title);
    const slug = getText(props.Slug) || slugify(title);
    const lang = (getText(props.Lang ?? props.Idioma) || 'pt').toLowerCase() === 'en' ? 'en' : 'pt';
    const date = getText(props.Date ?? props.Data) || new Date().toISOString().slice(0, 10);
    const tags = getText(props.Tags) || [];
    const cover = getText(props.Cover ?? props.Capa) || '';
    const audio = getText(props['Audio URL'] ?? props.Audio) || '';
    const video = getText(props['Video URL'] ?? props.Video) || '';
    const excerpt = getText(props.Excerpt ?? props.Resumo) || '';

    const mdBlocks = await n2m.pageToMarkdown(page.id);
    const mdString = n2m.toMarkdownString(mdBlocks);
    const body = typeof mdString === 'string' ? mdString : mdString.parent;

    const frontmatter = toFrontmatter({
      slug,
      title,
      date,
      lang,
      tags,
      ...(cover ? { cover } : {}),
      ...(audio ? { audio } : {}),
      ...(video ? { video } : {}),
      excerpt: excerpt || body.slice(0, 160).trim(),
      published: true
    });

    const filePath = path.join(contentDir, `${slug}.md`);
    const fileContent = `${frontmatter}${body}\n`;

    if (dryRun) {
      console.log(`[dry-run] Would write ${filePath}`);
    } else {
      fs.writeFileSync(filePath, fileContent, 'utf8');
      console.log(`Synced ${slug}.md`);
    }
    synced += 1;
  }

  console.log(`Notion sync complete: ${synced} page(s).`);
}

main().catch(error => {
  console.error('Notion sync failed:', error);
  process.exit(1);
});
