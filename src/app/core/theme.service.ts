import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'neokazi-theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
    private readonly document = inject(DOCUMENT);
    private readonly platformId = inject(PLATFORM_ID);
    private readonly isBrowser = isPlatformBrowser(this.platformId);

    readonly theme = signal<Theme>(this.initialTheme());
    readonly isDark = computed(() => this.theme() === 'dark');

    constructor() {
        effect(() => this.apply(this.theme()));
    }

    toggle(): void {
        const next: Theme = this.theme() === 'dark' ? 'light' : 'dark';
        this.theme.set(next);
        if (this.isBrowser) {
            localStorage.setItem(STORAGE_KEY, next);
        }
    }

    private initialTheme(): Theme {
        if (!this.isBrowser) {
            return 'light';
        }

        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored === 'light' || stored === 'dark') {
            return stored;
        }

        return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }

    private apply(theme: Theme): void {
        if (!this.isBrowser) {
            return;
        }

        const root = this.document.documentElement;
        root.classList.toggle('dark', theme === 'dark');
        root.style.colorScheme = theme;
    }
}
