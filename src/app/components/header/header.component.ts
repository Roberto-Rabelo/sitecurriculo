import { Component, OnDestroy, OnInit, HostListener, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, Subject, takeUntil } from 'rxjs';
import { TranslationService, Language } from '../../services/translation.service';
import { ThemeService, Theme } from '../../services/theme.service';
import { SeoService } from '../../services/seo.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent implements OnInit, OnDestroy {
  currentLanguage: Language = 'pt';
  currentTheme: Theme = 'dark';
  isMenuOpen = false;
  isScrolled = false;
  isThemeMenuOpen = false;
  isAboutMenuOpen = false;
  isBlogRoute = false;

  private destroy$ = new Subject<void>();

  constructor(
    public translationService: TranslationService,
    public themeService: ThemeService,
    private router: Router,
    private seoService: SeoService,
    @Inject(PLATFORM_ID) private platformId: object
  ) {}

  @HostListener('window:scroll', [])
  onWindowScroll() {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    this.isScrolled = window.scrollY > 50;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (!target.closest('.theme-selector')) {
      this.isThemeMenuOpen = false;
    }
    if (!target.closest('.about-menu')) {
      this.isAboutMenuOpen = false;
    }
  }

  ngOnInit() {
    this.updateRouteState(this.router.url);
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntil(this.destroy$)
      )
      .subscribe(event => {
        this.updateRouteState(event.urlAfterRedirects);
        if (!event.urlAfterRedirects.startsWith('/blog')) {
          this.seoService.resetToPortfolio();
        }
      });

    this.translationService.getCurrentLanguage().subscribe(lang => {
      this.currentLanguage = lang;
    });
    this.themeService.getCurrentTheme().subscribe(theme => {
      this.currentTheme = theme;
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private updateRouteState(url: string): void {
    this.isBlogRoute = url.startsWith('/blog');
    if (isPlatformBrowser(this.platformId)) {
      this.isScrolled = this.isBlogRoute ? true : window.scrollY > 50;
    } else {
      this.isScrolled = this.isBlogRoute;
    }
  }

  toggleLanguage() {
    const newLang: Language = this.currentLanguage === 'pt' ? 'en' : 'pt';
    this.translationService.setLanguage(newLang);
  }

  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
  }

  closeMenu() {
    this.isMenuOpen = false;
  }

  scrollToTop() {
    if (this.isBlogRoute) {
      this.router.navigate(['/']);
      this.closeMenu();
      return;
    }
    if (isPlatformBrowser(this.platformId)) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    this.closeMenu();
  }

  scrollToSection(sectionId: string) {
    if (this.isBlogRoute) {
      this.router.navigate(['/']).then(() => {
        setTimeout(() => this.scrollToElement(sectionId), 100);
      });
      this.closeMenu();
      return;
    }

    if (sectionId === 'home') {
      if (isPlatformBrowser(this.platformId)) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      this.closeMenu();
      return;
    }

    this.scrollToElement(sectionId);
    this.closeMenu();
  }

  private scrollToElement(sectionId: string): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const element = document.getElementById(sectionId);
    if (element) {
      const headerOffset = 80;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
      window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
    }
  }

  setTheme(theme: Theme) {
    this.themeService.setTheme(theme);
    this.isThemeMenuOpen = false;
  }

  toggleThemeMenu() {
    this.isThemeMenuOpen = !this.isThemeMenuOpen;
  }

  toggleAboutMenu() {
    this.isAboutMenuOpen = !this.isAboutMenuOpen;
  }

  getThemeIcon(theme: Theme): string {
    switch (theme) {
      case 'dark':
        return '🌙';
      case 'light':
        return '☀️';
      case 'purple':
        return '💜';
      default:
        return '🌙';
    }
  }

  asTheme(val: unknown): Theme {
    return val as Theme;
  }

  getThemeName(theme: Theme): string {
    switch (theme) {
      case 'dark':
        return this.currentLanguage === 'pt' ? 'Escuro' : 'Dark';
      case 'light':
        return this.currentLanguage === 'pt' ? 'Claro' : 'Light';
      case 'purple':
        return this.currentLanguage === 'pt' ? 'Roxo' : 'Purple';
      default:
        return 'Dark';
    }
  }
}
