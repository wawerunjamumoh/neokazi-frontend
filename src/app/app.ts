import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { FooterComponent } from './common/footer/footer';
import { NavbarComponent } from './common/navbar/navbar';
import { CompanyProfileService } from './common/company-profile/company-profile';
import { filter } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, FooterComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})

export class AppComponent implements OnInit {
  private router = inject(Router);
  private companyService = inject(CompanyProfileService);

  private readonly hideFooterPrefixes = ['/admin', '/login', '/register'];
  currentUrl = signal<string>('');

  showFooter = computed(() => {
    const url = this.currentUrl();
    return !this.hideFooterPrefixes.some((prefix) => url.startsWith(prefix));
  });

  ngOnInit(): void {
    this.companyService.loadProfile().subscribe();

    this.currentUrl.set(this.router.url);
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((e) => this.currentUrl.set(e.urlAfterRedirects));
  }
}
