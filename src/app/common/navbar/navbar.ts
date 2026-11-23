import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';

@Component({
    selector: 'app-navbar',
    standalone: true,
    imports: [RouterLink, RouterLinkActive],
    templateUrl: './navbar.html',
    styleUrl: './navbar.css'
})
export class NavbarComponent {
    readonly auth = inject(AuthService);
    readonly menuOpen = signal(false);

    closeMenu(): void {
        this.menuOpen.set(false);
    }

    logout(): void {
        this.closeMenu();
        this.auth.logout();
    }
}