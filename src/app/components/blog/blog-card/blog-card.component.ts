import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BlogPostMeta } from '../../../models/blog.model';
import { TranslationService } from '../../../services/translation.service';

@Component({
  selector: 'app-blog-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './blog-card.component.html',
  styleUrl: './blog-card.component.scss'
})
export class BlogCardComponent {
  @Input({ required: true }) post!: BlogPostMeta;

  constructor(public translationService: TranslationService) {}

  formatDate(date: string): string {
    const locale = this.translationService.getCurrentLanguageValue() === 'pt' ? 'pt-BR' : 'en-US';
    return new Date(date).toLocaleDateString(locale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }
}
