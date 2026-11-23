import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login';
import { RegisterComponent } from './features/auth/register/register';
import { roleGuard } from './core/auth/role-guard';

export const routes: Routes = [

    {
        path: '',
        loadComponent: () => import('./features/public-browse/pages/landing/landing').then(m => m.Landing)
    },
    {
        path: 'properties',
        loadComponent: () => import('./features/public-browse/pages/home-browse/home-browse').then(m => m.HomeBrowse)
    },
    {
        path: 'properties/:id',
        loadComponent: () => import('./features/public-browse/pages/listing-detail/listing-detail').then(m => m.ListingDetail)
    },
    { path: 'login', component: LoginComponent },
    { path: 'register', component: RegisterComponent },
    {
        path: 'workspace',
        canMatch: [roleGuard],
        data: { roles: ['AGENT', 'ADMIN'] },
        children: [
            {
                path: '',
                loadComponent: () => import('./features/workspace/pages/my-properties/my-properties').then(m => m.MyProperties)
            },
            {
                path: 'new',
                loadComponent: () => import('./features/workspace/pages/property-editor/property-editor').then(m => m.PropertyEditor)
            },
            {
                path: 'edit/:id',
                loadComponent: () => import('./features/workspace/pages/property-editor/property-editor').then(m => m.PropertyEditor)
            }
        ]
    },
    {
        path: 'admin',
        canMatch: [roleGuard],
        data: { roles: ['ADMIN'] },
        loadComponent: () => import('./features/admin-console/pages/admin-shell/admin-shell').then(m => m.AdminShell),
        children: [
            { path: '', redirectTo: 'overview', pathMatch: 'full' },
            {
                path: 'overview',
                loadComponent: () => import('./features/admin-console/pages/overview/overview').then(m => m.Overview)
            },
            {
                path: 'users',
                loadComponent: () => import('./features/admin-console/pages/users-manage/users-manage').then(m => m.UsersManage)
            },
            {
                path: 'logs',
                loadComponent: () => import('./features/admin-console/pages/audit-logs/audit-logs').then(m => m.AuditLogs)
            }
        ]
    },
    { path: '', redirectTo: 'properties', pathMatch: 'full' }
];
