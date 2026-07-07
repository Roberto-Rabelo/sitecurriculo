import {
  AfterViewInit,
  Component,
  ElementRef,
  Inject,
  Input,
  OnChanges,
  OnDestroy,
  PLATFORM_ID,
  SimpleChanges,
  ViewChild
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CommonModule } from '@angular/common';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-giscus',
  standalone: true,
  imports: [CommonModule],
  template: `<div #giscusContainer class="giscus-container"></div>`,
  styles: [`
    .giscus-container {
      margin-top: 2rem;
      min-height: 100px;
    }
  `]
})
export class GiscusComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() term = '';
  @ViewChild('giscusContainer', { static: true }) container!: ElementRef<HTMLDivElement>;

  private scriptEl?: HTMLScriptElement;

  constructor(@Inject(PLATFORM_ID) private platformId: object) {}

  ngAfterViewInit(): void {
    this.loadGiscus();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['term'] && !changes['term'].firstChange) {
      this.loadGiscus();
    }
  }

  ngOnDestroy(): void {
    this.scriptEl?.remove();
  }

  private loadGiscus(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const { repo, repoId, category, categoryId, mapping, theme } = environment.giscus;

    if (!repoId || !categoryId) {
      this.container.nativeElement.innerHTML =
        '<p class="giscus-placeholder">Configure Giscus em environment (repoId e categoryId).</p>';
      return;
    }

    this.container.nativeElement.innerHTML = '';
    this.scriptEl?.remove();

    const script = document.createElement('script');
    script.src = 'https://giscus.app/client.js';
    script.setAttribute('data-repo', repo);
    script.setAttribute('data-repo-id', repoId);
    script.setAttribute('data-category', category);
    script.setAttribute('data-category-id', categoryId);
    script.setAttribute('data-mapping', mapping);
    script.setAttribute('data-strict', '0');
    script.setAttribute('data-reactions-enabled', '1');
    script.setAttribute('data-emit-metadata', '0');
    script.setAttribute('data-input-position', 'top');
    script.setAttribute('data-theme', theme);
    script.setAttribute('data-lang', 'pt');
    script.setAttribute('data-loading', 'lazy');
    if (this.term) {
      script.setAttribute('data-term', this.term);
    }
    script.crossOrigin = 'anonymous';
    script.async = true;

    this.container.nativeElement.appendChild(script);
    this.scriptEl = script;
  }
}
