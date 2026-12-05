import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login';
import { RegisterComponent } from './features/auth/register/register';
import { roleGuard } from './core/auth/role-guard';

export const routes: Routes = [
    {
        path: '',
        loadComponent: () => import('./features/public-browse/pages/landing/landing').then(m => m.Landing),
        title: 'Neo Kazi Services — Your Real Estate Partner',
    },
    {
        path: 'properties',
        loadComponent: () => import('./features/public-browse/pages/home-browse/home-browse').then(m => m.HomeBrowse),
        title: 'Properties',
    },
    {
        path: 'properties/:id',
        loadComponent: () => import('./features/public-browse/pages/listing-detail/listing-detail').then(m => m.ListingDetail),
        title: 'Property details — Neo Kazi Services',
    },

    // Public Informational & Legal Pages
    {
        path: 'about',
        loadComponent: () => import('./features/public-browse/pages/about/about').then(m => m.About),
        title: 'About Us — Neo Kazi Services',
    },
    {
        path: 'company',
        loadComponent: () => import('./features/public-browse/pages/company/company').then(m => m.CompanyProfilePage),
        title: 'Company Profile — Neo Kazi Services',
    },
    {
        path: 'contact',
        loadComponent: () => import('./features/public-browse/pages/contact-us/contact-us').then(m => m.ContactUs),
        title: 'Contact Us — Neo Kazi Services',
    },
    {
        path: 'help',
        loadComponent: () => import('./features/public-browse/pages/help-faq/help-faq').then(m => m.HelpFaq),
        title: 'Help & FAQs — Neo Kazi Services',
    },
    {
        path: 'privacy',
        loadComponent: () => import('./features/public-browse/pages/privacy-policy/privacy-policy').then(m => m.PrivacyPolicy),
        title: 'Privacy Policy — Neo Kazi Services',
    },
    {
        path: 'terms',
        loadComponent: () => import('./features/public-browse/pages/terms-of-service/terms-of-service').then(m => m.TermsOfService),
        title: 'Terms of Service — Neo Kazi Services',
    },
    {
        path: 'cookies',
        loadComponent: () => import('./features/public-browse/pages/cookie-policy/cookie-policy').then(m => m.CookiePolicy),
        title: 'Cookie Policy — Neo Kazi Services',
    },

    // Auth Routes
    {
        path: 'login',
        component: LoginComponent,
        title: 'Neo Kazi Login',
    },
    {
        path: 'register',
        component: RegisterComponent,
        title: 'New Account',
    },
    {
        path: 'unauthorized',
        loadComponent: () => import('./features/auth/unauthorized/unauthorized').then(m => m.Unauthorized),
        title: 'Access denied — Neo Kazi Services',
    },

    // Agent & Admin Workspace
    {
        path: 'workspace',
        canMatch: [roleGuard],
        data: { roles: ['AGENT', 'ADMIN'] },
        title: 'Workspace',
        children: [
            {
                path: '',
                loadComponent: () => import('./features/workspace/pages/my-properties/my-properties').then(m => m.MyProperties),
                title: 'My properties — Neo Kazi Workspace',
            },
            {
                path: 'profile',
                loadComponent: () => import('./features/workspace/pages/profile/profile').then(m => m.Profile),
                title: 'My profile — Neo Kazi Workspace',
            },
            {
                path: 'new',
                loadComponent: () => import('./features/workspace/pages/property-editor/property-editor').then(m => m.PropertyEditor),
                title: 'New property — Neo Kazi Workspace',
            },
            {
                path: 'edit/:id',
                loadComponent: () => import('./features/workspace/pages/property-editor/property-editor').then(m => m.PropertyEditor),
                title: 'Edit property — Neo Kazi Workspace',
            },
        ],
    },

    // Admin Console
    {
        path: 'admin',
        canMatch: [roleGuard],
        data: { roles: ['ADMIN'] },
        loadComponent: () => import('./features/admin-console/pages/admin-shell/admin-shell').then(m => m.AdminShell),
        title: 'Admin Workspace',
        children: [
            { path: '', redirectTo: 'overview', pathMatch: 'full' },
            {
                path: 'overview',
                loadComponent: () => import('./features/admin-console/pages/overview/overview').then(m => m.Overview),
                title: 'Overview — Neo Kazi Admin',
            },
            {
                path: 'users',
                loadComponent: () => import('./features/admin-console/pages/users-manage/users-manage').then(m => m.UsersManage),
                title: 'Users — Neo Kazi Admin',
            },
            {
                path: 'types',
                loadComponent: () => import('./features/admin-console/pages/property-types-manage/property-types-manage').then(m => m.PropertyTypesManage),
                title: 'Property types — Neo Kazi Admin',
            },
            {
                path: 'company-profile',
                loadComponent: () => import('./features/admin-console/pages/company-profile-editor/company-profile-editor').then(m => m.CompanyProfileEditor),
                title: 'Company Profile — Admin',
            },
            {
                path: 'logs',
                loadComponent: () => import('./features/admin-console/pages/audit-logs/audit-logs').then(m => m.AuditLogs),
                title: 'Audit logs — Neo Kazi Admin',
            },
        ],
    },

    // Fallback for unknown URLs
    {
        path: '**',
        loadComponent: () => import('./features/public-browse/pages/not-found/not-found').then(m => m.NotFound),
        title: 'Page not found — Neo Kazi Services',
    },
];
