import { Injectable } from '@angular/core';

declare const gtag: (...args: unknown[]) => void;

@Injectable({
  providedIn: 'root'
})
export class AnalyticsService {
  trackArticleView(slug: string, title: string, lang: string): void {
    if (typeof gtag !== 'function') {
      return;
    }

    gtag('event', 'article_view', {
      article_slug: slug,
      article_title: title,
      article_lang: lang
    });
  }
}
