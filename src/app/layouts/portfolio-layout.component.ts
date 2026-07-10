import { Component } from '@angular/core';
import { HeroComponent } from '../components/hero/hero.component';
import { BlogPreviewComponent } from '../components/blog/blog-preview/blog-preview.component';
import { ExperienceComponent } from '../components/experience/experience.component';
import { EducationComponent } from '../components/education/education.component';
import { ProjectsComponent } from '../components/projects/projects.component';
import { SkillsComponent } from '../components/skills/skills.component';
import { ExtracurricularComponent } from '../components/extracurricular/extracurricular.component';
import { ContactComponent } from '../components/contact/contact.component';
import { SeoService } from '../services/seo.service';

@Component({
  selector: 'app-portfolio-layout',
  standalone: true,
  imports: [
    HeroComponent,
    BlogPreviewComponent,
    ExperienceComponent,
    EducationComponent,
    ProjectsComponent,
    SkillsComponent,
    ExtracurricularComponent,
    ContactComponent
  ],
  templateUrl: './portfolio-layout.component.html',
  styleUrl: './portfolio-layout.component.scss'
})
export class PortfolioLayoutComponent {
  constructor(private seoService: SeoService) {
    this.seoService.resetToPortfolio();
  }
}
