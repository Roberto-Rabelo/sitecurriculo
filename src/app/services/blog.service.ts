import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, of, shareReplay, catchError } from 'rxjs';
import { BlogPost, BlogPostsData } from '../models/blog.model';
import { Language } from './translation.service';

@Injectable({
  providedIn: 'root'
})
export class BlogService {
  private postsCache$?: Observable<BlogPostsData>;

  constructor(private http: HttpClient) {}

  private loadPostsData(): Observable<BlogPostsData> {
    if (!this.postsCache$) {
      this.postsCache$ = this.http.get<BlogPostsData>('assets/blog/posts.json').pipe(
        catchError(() => of({ generatedAt: '', siteUrl: '', posts: [] })),
        shareReplay(1)
      );
    }
    return this.postsCache$;
  }

  getPublishedPosts(lang?: Language): Observable<BlogPost[]> {
    return this.loadPostsData().pipe(
      map(data =>
        data.posts
          .filter(post => post.published && (!lang || post.lang === lang))
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      )
    );
  }

  getLatestPosts(limit: number, lang?: Language): Observable<BlogPost[]> {
    return this.getPublishedPosts(lang).pipe(
      map(posts => posts.slice(0, limit))
    );
  }

  getPostBySlug(slug: string): Observable<BlogPost | undefined> {
    return this.loadPostsData().pipe(
      map(data => data.posts.find(post => post.slug === slug && post.published))
    );
  }

  getAllTags(lang?: Language): Observable<string[]> {
    return this.getPublishedPosts(lang).pipe(
      map(posts => [...new Set(posts.flatMap(post => post.tags))].sort())
    );
  }

  getSiteUrl(): Observable<string> {
    return this.loadPostsData().pipe(map(data => data.siteUrl));
  }
}
