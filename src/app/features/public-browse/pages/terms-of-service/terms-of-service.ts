import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CompanyProfileService } from '../../../../common/company-profile/company-profile';

@Component({
  selector: 'app-terms-of-service',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './terms-of-service.html',
})
export class TermsOfService {
  readonly companyService = inject(CompanyProfileService);
  lastUpdated = 'November 2026';
}
