import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { BlogPost } from '../models/blog.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class SeoService {
  private title = inject(Title);
  private meta = inject(Meta);

  updateForPost(post: BlogPost): void {
    const pageTitle = `${post.title} | Roberto Rabelo`;
    const description = post.excerpt;
    const url = `${environment.siteUrl}/blog/${post.slug}`;
    const image = post.cover?.startsWith('http')
      ? post.cover
      : `${environment.siteUrl}/${post.cover ?? ''}`;

    this.title.setTitle(pageTitle);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:title', content: post.title });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:type', content: 'article' });
    this.meta.updateTag({ property: 'og:url', content: url });
    if (post.cover) {
      this.meta.updateTag({ property: 'og:image', content: image });
    }
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.meta.updateTag({ name: 'twitter:title', content: post.title });
    this.meta.updateTag({ name: 'twitter:description', content: description });
    if (post.cover) {
      this.meta.updateTag({ name: 'twitter:image', content: image });
    }
  }

  updateForBlogList(lang: 'pt' | 'en'): void {
    const title = lang === 'pt' ? 'Blog | Roberto Rabelo' : 'Blog | Roberto Rabelo';
    const description =
      lang === 'pt'
        ? 'Artigos sobre tecnologia, carreira e desenvolvimento de software.'
        : 'Articles about technology, career, and software development.';

    this.title.setTitle(title);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:title', content: title });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:type', content: 'website' });
    this.meta.updateTag({ property: 'og:url', content: `${environment.siteUrl}/blog` });
  }

  resetToPortfolio(): void {
    this.title.setTitle('Roberto Rabelo - Desenvolvedor Full Stack');
    this.meta.updateTag({
      name: 'description',
      content:
        'Portfolio de Roberto Rabelo Gonzaga Junior - Desenvolvedor Full Stack especializado em C#, Angular, ASP.NET Core e tecnologias modernas'
    });
  }
}
