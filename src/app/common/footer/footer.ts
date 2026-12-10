import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { CompanyProfileService } from '../../common/company-profile/company-profile.js';

interface FooterColumn {
    title: string;
    links: { label: string; route: string; badge?: string; queryParams?: Record<string, string> }[];
}

@Component({
    selector: 'app-footer',
    standalone: true,
    imports: [CommonModule, RouterModule, ReactiveFormsModule],
    templateUrl: './footer.html',
})
export class FooterComponent {
    private fb = inject(FormBuilder);
    private sanitizer = inject(DomSanitizer);
    readonly companyService = inject(CompanyProfileService);

    currentYear = new Date().getFullYear();
    subscribed = false;

    newsletterForm = this.fb.group({
        email: ['', [Validators.required, Validators.email]],
    });

    columns: FooterColumn[] = [
        {
            title: 'Browse Properties',
            links: [
                { label: 'All Properties', route: '/properties' },
                { label: 'Homes for Sale', route: '/properties', badge: 'FEATURED', queryParams: { purpose: 'sale' } },
                { label: 'Apartments for Rent', route: '/properties', queryParams: { purpose: 'rent' } },
                { label: 'Short & Weekend Stays', route: '/properties', queryParams: { purpose: 'short_stay' } },
            ],
        },
        {
            title: 'For Owners & Agents',
            links: [
                { label: 'List a Property', route: '/workspace/new' },
                { label: 'Manage Listings', route: '/workspace' },
                { label: 'Agent Registration', route: '/register' },
                { label: 'Book a Viewing', route: '/contact' },
            ],
        },
        {
            title: 'Company',
            links: [
                { label: 'About Us', route: '/about' },
                { label: 'Help & FAQs', route: '/help' },
                { label: 'Contact Us', route: '/contact' },
            ],
        },
    ];


    private readonly svgMap: Record<string, string> = {
        phone: `<svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>`,
        email: `<svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>`,
        whatsapp: `<svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86s.274.072.376-.043c.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.1.824z"/><path d="M12 2C6.486 2 2 6.486 2 12c0 1.766.462 3.49 1.339 5.008L2 22l5.125-1.314A9.946 9.946 0 0012 22c5.514 0 10-4.486 10-10S17.514 2 12 2zm0 18.182c-1.564 0-3.095-.42-4.432-1.215l-.318-.189-3.041.78.812-2.964-.207-.33A8.153 8.153 0 013.818 12c0-4.512 3.67-8.182 8.182-8.182s8.182 3.67 8.182 8.182-3.67 8.182-8.182 8.182z"/></svg>`,
        instagram: `<svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>`,
        tiktok: `<svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64 2.93 2.93 0 01.88.13V9.4a6.84 6.84 0 00-1-.05A6.33 6.33 0 005 20.1a6.34 6.34 0 0010.86-4.43v-7a8.16 8.16 0 004.77 1.52v-3.4a4.85 4.85 0 01-1-.1z"/></svg>`,
        youtube: `<svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>`,
        facebook: `<svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/></svg>`,
        linkedin: `<svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/></svg>`,
        x: `<svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`,
    };

    getIcon(platform: string): SafeHtml {
        const svg = this.svgMap[platform.toLowerCase()] ?? this.svgMap['email'];
        return this.sanitizer.bypassSecurityTrustHtml(svg);
    }

    onSubscribe(): void {
        if (this.newsletterForm.valid) {
            this.subscribed = true;
            this.newsletterForm.reset();
        }
    }
}
