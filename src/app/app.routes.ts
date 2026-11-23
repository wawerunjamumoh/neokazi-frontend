import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login';
import { roleGuard } from './core/auth/role-guard';

export const routes: Routes = [
    {
        path: 'properties',
        loadComponent: () => import('./features/public-browse/pages/home-browse/home-browse').then(m => m.HomeBrowse)
    },
    {
        path: 'properties/:id',
        loadComponent: () => import('./features/public-browse/pages/listing-detail/listing-detail').then(m => m.ListingDetail)
    },
    { path: 'login', component: LoginComponent },
    {
        path: 'workspace',
        canMatch: [roleGuard],
        data: { roles: ['AGENT', 'ADMIN'] },
        loadComponent: () => Promise.resolve(LoginComponent)
    },
    {
        path: 'admin',
        canMatch: [roleGuard],
        data: { roles: ['ADMIN'] },
        loadComponent: () => Promise.resolve(LoginComponent)
    },
    { path: '', redirectTo: 'properties', pathMatch: 'full' }
];
