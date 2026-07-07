import { Language } from '../services/translation.service';

export interface BlogPostMeta {
  slug: string;
  title: string;
  date: string;
  lang: Language;
  tags: string[];
  cover?: string;
  audio?: string;
  video?: string;
  excerpt: string;
  published: boolean;
  readingTimeMinutes: number;
}

export interface BlogPost extends BlogPostMeta {
  contentHtml: string;
}

export interface BlogPostsData {
  generatedAt: string;
  siteUrl: string;
  posts: BlogPost[];
}

export interface ArticleStats {
  slug: string;
  views: number;
  likes: number;
  likedByVisitor: boolean;
}
