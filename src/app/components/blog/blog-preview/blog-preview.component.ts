import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { BlogPost } from '../../../models/blog.model';
import { BlogService } from '../../../services/blog.service';
import { TranslationService } from '../../../services/translation.service';
import { BlogCardComponent } from '../blog-card/blog-card.component';

@Component({
  selector: 'app-blog-preview',
  standalone: true,
  imports: [CommonModule, RouterLink, BlogCardComponent],
  templateUrl: './blog-preview.component.html',
  styleUrl: './blog-preview.component.scss'
})
export class BlogPreviewComponent implements OnInit, OnDestroy {
  posts: BlogPost[] = [];
  private destroy$ = new Subject<void>();

  constructor(
    private blogService: BlogService,
    public translationService: TranslationService
  ) {}

  ngOnInit(): void {
    this.loadPosts();
    this.translationService
      .getCurrentLanguage()
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.loadPosts());
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadPosts(): void {
    const lang = this.translationService.getCurrentLanguageValue();
    this.blogService.getLatestPosts(3, lang).subscribe(posts => {
      this.posts = posts;
    });
  }
}
