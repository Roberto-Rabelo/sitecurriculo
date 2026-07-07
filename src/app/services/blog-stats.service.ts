import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { ArticleStats } from '../models/blog.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class BlogStatsService {
  private readonly visitorHashKey = 'blog-visitor-hash';
  private platformId = inject(PLATFORM_ID);

  constructor(private http: HttpClient) {}

  private isConfigured(): boolean {
    return Boolean(environment.supabase.url && environment.supabase.anonKey);
  }

  private getVisitorHash(): string {
    if (!isPlatformBrowser(this.platformId)) {
      return 'ssr-visitor';
    }

    let hash = localStorage.getItem(this.visitorHashKey);
    if (!hash) {
      hash = crypto.randomUUID();
      localStorage.setItem(this.visitorHashKey, hash);
    }
    return hash;
  }

  private supabaseHeaders(): HttpHeaders {
    return new HttpHeaders({
      apikey: environment.supabase.anonKey,
      Authorization: `Bearer ${environment.supabase.anonKey}`,
      'Content-Type': 'application/json'
    });
  }

  getStats(slug: string): Observable<ArticleStats> {
    if (!this.isConfigured() || !isPlatformBrowser(this.platformId)) {
      return of({ slug, views: 0, likes: 0, likedByVisitor: false });
    }

    const visitorHash = this.getVisitorHash();
    const url = `${environment.supabase.url}/rest/v1/rpc/get_article_stats`;

    return this.http.post<{ views: number; likes: number; liked_by_visitor: boolean }>(
      url,
      { p_slug: slug, p_visitor_hash: visitorHash },
      { headers: this.supabaseHeaders() }
    ).pipe(
      map(result => ({
        slug,
        views: result.views ?? 0,
        likes: result.likes ?? 0,
        likedByVisitor: result.liked_by_visitor ?? false
      })),
      catchError(() => of({ slug, views: 0, likes: 0, likedByVisitor: false }))
    );
  }

  incrementView(slug: string): Observable<ArticleStats> {
    if (!this.isConfigured() || !isPlatformBrowser(this.platformId)) {
      return of({ slug, views: 0, likes: 0, likedByVisitor: false });
    }

    const visitorHash = this.getVisitorHash();
    const url = `${environment.supabase.url}/rest/v1/rpc/increment_article_view`;

    return this.http.post<{ views: number; likes: number; liked_by_visitor: boolean }>(
      url,
      { p_slug: slug, p_visitor_hash: visitorHash },
      { headers: this.supabaseHeaders() }
    ).pipe(
      map(result => ({
        slug,
        views: result.views ?? 0,
        likes: result.likes ?? 0,
        likedByVisitor: result.liked_by_visitor ?? false
      })),
      catchError(() => this.getStats(slug))
    );
  }

  toggleLike(slug: string): Observable<ArticleStats> {
    if (!this.isConfigured() || !isPlatformBrowser(this.platformId)) {
      return of({ slug, views: 0, likes: 0, likedByVisitor: false });
    }

    const visitorHash = this.getVisitorHash();
    const url = `${environment.supabase.url}/rest/v1/rpc/toggle_article_like`;

    return this.http.post<{ views: number; likes: number; liked_by_visitor: boolean }>(
      url,
      { p_slug: slug, p_visitor_hash: visitorHash },
      { headers: this.supabaseHeaders() }
    ).pipe(
      map(result => ({
        slug,
        views: result.views ?? 0,
        likes: result.likes ?? 0,
        likedByVisitor: result.liked_by_visitor ?? false
      })),
      catchError(() => this.getStats(slug))
    );
  }
}
