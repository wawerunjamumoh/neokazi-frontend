import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CompanyProfileService } from '../../../../common/company-profile/company-profile';

@Component({
  selector: 'app-cookie-policy',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cookie-policy.html',
})
export class CookiePolicy {
  readonly companyService = inject(CompanyProfileService);
  lastUpdated = 'November 2026';
}
