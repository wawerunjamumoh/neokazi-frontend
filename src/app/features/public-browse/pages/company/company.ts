import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CompanyProfileService } from '../../../../common/company-profile/company-profile';

@Component({
  selector: 'app-company-profile-page',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './company.html',
})
export class CompanyProfilePage {
  readonly companyService = inject(CompanyProfileService);
}
