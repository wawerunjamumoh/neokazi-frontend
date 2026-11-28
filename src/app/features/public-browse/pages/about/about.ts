import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CompanyProfileService } from '../../../../common/company-profile/company-profile';

// Pull company biodata

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './about.html',
})
export class About {
  readonly companyService = inject(CompanyProfileService);

  pillars = [
    {
      title: 'Verified Listings Only',
      description: 'Every home, apartment, and commercial space on our platform undergoes ownership and documentation checks before going live.',
    },
    {
      title: 'Transparent Pricing',
      description: 'Clear rental terms, upfront service charges, and honest market valuations with zero hidden brokerage surprises.',
    },
    {
      title: 'Seamless Viewings & Support',
      description: 'Schedule physical or virtual property tours effortlessly and connect directly with responsive property specialists.',
    },
  ];
}
