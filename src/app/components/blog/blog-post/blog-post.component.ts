import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DomSanitizer, SafeHtml, SafeResourceUrl } from '@angular/platform-browser';
import { Subject, switchMap, takeUntil } from 'rxjs';
import { BlogPost } from '../../../models/blog.model';
import { AnalyticsService } from '../../../services/analytics.service';
import { BlogService } from '../../../services/blog.service';
import { BlogStatsService } from '../../../services/blog-stats.service';
import { SeoService } from '../../../services/seo.service';
import { TranslationService } from '../../../services/translation.service';
import { ArticleStats } from '../../../models/blog.model';
import { GiscusComponent } from '../giscus/giscus.component';

@Component({
  selector: 'app-blog-post',
  standalone: true,
  imports: [CommonModule, RouterLink, GiscusComponent],
  templateUrl: './blog-post.component.html',
  styleUrl: './blog-post.component.scss'
})
export class BlogPostComponent implements OnInit, OnDestroy {
  post: BlogPost | null = null;
  contentHtml: SafeHtml | null = null;
  videoUrl: SafeResourceUrl | null = null;
  stats: ArticleStats = { slug: '', views: 0, likes: 0, likedByVisitor: false };
  likeLoading = false;
  notFound = false;

  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private blogService: BlogService,
    private blogStatsService: BlogStatsService,
    private analyticsService: AnalyticsService,
    private seoService: SeoService,
    private sanitizer: DomSanitizer,
    public translationService: TranslationService
  ) {}

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        switchMap(params => {
          const slug = params.get('slug') ?? '';
          return this.blogService.getPostBySlug(slug);
        }),
        takeUntil(this.destroy$)
      )
      .subscribe(post => {
        if (!post) {
          this.notFound = true;
          this.post = null;
          return;
        }

        this.notFound = false;
        this.post = post;
        this.contentHtml = this.sanitizer.bypassSecurityTrustHtml(post.contentHtml);
        this.videoUrl = post.video ? this.sanitizer.bypassSecurityTrustResourceUrl(this.normalizeVideoUrl(post.video)) : null;
        this.seoService.updateForPost(post);
        this.analyticsService.trackArticleView(post.slug, post.title, post.lang);
        this.blogStatsService.incrementView(post.slug).subscribe(stats => {
          this.stats = stats;
        });
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  toggleLike(): void {
    if (!this.post || this.likeLoading) {
      return;
    }

    this.likeLoading = true;
    this.blogStatsService.toggleLike(this.post.slug).subscribe({
      next: stats => {
        this.stats = stats;
        this.likeLoading = false;
      },
      error: () => {
        this.likeLoading = false;
      }
    });
  }

  formatDate(date: string): string {
    const locale = this.translationService.getCurrentLanguageValue() === 'pt' ? 'pt-BR' : 'en-US';
    return new Date(date).toLocaleDateString(locale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  private normalizeVideoUrl(url: string): string {
    if (url.includes('youtube.com/watch')) {
      const videoId = new URL(url).searchParams.get('v');
      return videoId ? `https://www.youtube.com/embed/${videoId}` : url;
    }
    if (url.includes('youtu.be/')) {
      const videoId = url.split('youtu.be/')[1]?.split('?')[0];
      return videoId ? `https://www.youtube.com/embed/${videoId}` : url;
    }
    return url;
  }
}
