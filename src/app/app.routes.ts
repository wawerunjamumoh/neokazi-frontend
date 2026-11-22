import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login';
import { roleGuard } from './core/auth/role-guard';

export const routes: Routes = [
    { path: 'login', component: LoginComponent },
    {
        path: 'workspace',
        canMatch: [roleGuard],
        data: { roles: ['AGENT', 'ADMIN'] },
        // Temporary inline component until Lesson 3
        loadComponent: () => Promise.resolve(LoginComponent)
    },
    {
        path: 'admin',
        canMatch: [roleGuard],
        data: { roles: ['ADMIN'] },
        loadComponent: () => Promise.resolve(LoginComponent)
    },
    { path: '', redirectTo: 'login', pathMatch: 'full' }
];
