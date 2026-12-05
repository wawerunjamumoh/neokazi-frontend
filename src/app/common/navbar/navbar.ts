import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { ThemeService } from '../../core/theme.service';

@Component({
    selector: 'app-navbar',
    standalone: true,
    imports: [RouterLink, RouterLinkActive],
    templateUrl: './navbar.html',
    styleUrl: './navbar.css'
})
export class NavbarComponent {
    readonly auth = inject(AuthService);
    readonly theme = inject(ThemeService);
    readonly menuOpen = signal(false);
    readonly profileOpen = signal(false);

    closeMenu(): void {
        this.menuOpen.set(false);
        this.profileOpen.set(false);
    }

    displayName(): string {
        const user = this.auth.currentUser();
        if (!user) return 'User';
        const name = user.name?.trim();
        if (name && name !== user.id) return name;
        const emailName = user.email?.split('@')[0]?.trim();
        return emailName || 'User';
    }

    initials(): string {
        const name = this.displayName();
        return name.split(/\s+/).filter(Boolean).slice(0, 2)
            .map((part) => part.charAt(0).toUpperCase()).join('') || 'U';
    }

    toggleProfile(): void {
        this.profileOpen.update((open) => !open);
    }

    logout(): void {
        this.closeMenu();
        this.auth.logout();
    }
}