import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { BlogPost } from '../../../models/blog.model';
import { BlogService } from '../../../services/blog.service';
import { SeoService } from '../../../services/seo.service';
import { TranslationService } from '../../../services/translation.service';
import { BlogCardComponent } from '../blog-card/blog-card.component';

@Component({
  selector: 'app-blog-list',
  standalone: true,
  imports: [CommonModule, RouterLink, BlogCardComponent],
  templateUrl: './blog-list.component.html',
  styleUrl: './blog-list.component.scss'
})
export class BlogListComponent implements OnInit, OnDestroy {
  posts: BlogPost[] = [];
  filteredPosts: BlogPost[] = [];
  tags: string[] = [];
  selectedTag = '';
  private destroy$ = new Subject<void>();

  constructor(
    private blogService: BlogService,
    private seoService: SeoService,
    public translationService: TranslationService
  ) {}

  ngOnInit(): void {
    this.loadPosts();
    this.translationService
      .getCurrentLanguage()
      .pipe(takeUntil(this.destroy$))
      .subscribe(lang => {
        this.seoService.updateForBlogList(lang);
        this.loadPosts();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadPosts(): void {
    const lang = this.translationService.getCurrentLanguageValue();
    this.blogService.getPublishedPosts(lang).subscribe(posts => {
      this.posts = posts;
      this.applyFilter();
    });
    this.blogService.getAllTags(lang).subscribe(tags => {
      this.tags = tags;
    });
  }

  selectTag(tag: string): void {
    this.selectedTag = this.selectedTag === tag ? '' : tag;
    this.applyFilter();
  }

  private applyFilter(): void {
    this.filteredPosts = this.selectedTag
      ? this.posts.filter(post => post.tags.includes(this.selectedTag))
      : this.posts;
  }
}
