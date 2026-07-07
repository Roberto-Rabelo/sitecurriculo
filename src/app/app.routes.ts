import { Routes } from '@angular/router';
import { PortfolioLayoutComponent } from './layouts/portfolio-layout.component';
import { BlogListComponent } from './components/blog/blog-list/blog-list.component';
import { BlogPostComponent } from './components/blog/blog-post/blog-post.component';

export const routes: Routes = [
  {
    path: '',
    component: PortfolioLayoutComponent
  },
  {
    path: 'blog',
    component: BlogListComponent
  },
  {
    path: 'blog/:slug',
    component: BlogPostComponent
  },
  {
    path: '**',
    redirectTo: ''
  }
];
