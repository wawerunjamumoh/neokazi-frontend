import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CompanyProfileService } from '../../../../common/company-profile/company-profile';

@Component({
  selector: 'app-privacy-policy',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './privacy-policy.html',
})
export class PrivacyPolicy {
  readonly companyService = inject(CompanyProfileService);
  lastUpdated = 'November 2026';
}
