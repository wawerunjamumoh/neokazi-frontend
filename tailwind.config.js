/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./src/**/*.{js,ts,jsx,tsx,mdx}",
        "./app/**/*.{js,ts,jsx,tsx,mdx}",
        "./components/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                brand: {
                    navy: {
                        DEFAULT: '#1A3668',
                        hover: '#12264A',
                        soft: 'var(--brand-navy-soft)',
                    },
                    terracotta: {
                        DEFAULT: '#A81813',
                        hover: '#86130F',
                        soft: 'var(--brand-terracotta-soft)',
                        accent: 'var(--brand-terracotta-accent)',
                    },
                    royal: '#264A9E',
                    accent: 'var(--brand-accent)',
                },
                whatsapp: {
                    DEFAULT: '#16A34A',
                    hover: '#15803D',
                    soft: '#86EFAC',
                },
                surface: {
                    primary: 'var(--surface-primary)',
                    card: 'var(--surface-card)',
                    subtle: 'var(--surface-subtle)',
                },
                border: {
                    subtle: 'var(--border-subtle)',
                },
                ink: {
                    primary: 'var(--ink-primary)',
                    secondary: 'var(--ink-secondary)',
                    muted: 'var(--ink-muted)',
                },
                status: {
                    success: 'var(--status-success)',
                    warning: 'var(--status-warning)',
                    danger: 'var(--status-danger)',
                    info: 'var(--status-info)',
                },
                onnavy: {
                    muted: '#CBD5E1',
                    text: '#E4E9F1',
                    accent: '#E6B9A2',
                },
            },
            fontFamily: {
                heading: ['"Plus Jakarta Sans"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
                body: ['"Inter"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
            },
            fontSize: {
                'display': ['2rem', { lineHeight: '1.2', letterSpacing: '-0.02em', fontWeight: '700' }],
                'h1': ['1.5rem', { lineHeight: '1.25', letterSpacing: '-0.015em', fontWeight: '700' }],
                'h2': ['1.125rem', { lineHeight: '1.3', letterSpacing: '-0.01em', fontWeight: '600' }],
                'price': ['1.125rem', { lineHeight: '1.2', letterSpacing: '0em', fontWeight: '700' }],
                'body-default': ['0.9375rem', { lineHeight: '1.5', letterSpacing: '0em', fontWeight: '400' }],
                'specs': ['0.8125rem', { lineHeight: '1.4', letterSpacing: '0em', fontWeight: '500' }],
                'btn': ['0.875rem', { lineHeight: '1.0', letterSpacing: '0.01em', fontWeight: '600' }],
                'badge': ['0.6875rem', { lineHeight: '1.0', letterSpacing: '0.06em', fontWeight: '600' }],
                'field': ['0.875rem', { lineHeight: '1.5', letterSpacing: '0em', fontWeight: '400' }],
                'lead': ['1rem', { lineHeight: '1.6', letterSpacing: '0em', fontWeight: '400' }],
            },
            spacing: {
                'space-1': '4px',
                'space-2': '8px',
                'space-3': '12px',
                'space-4': '16px',
                'space-5': '20px',
                'space-6': '24px',
                'space-8': '32px',
            },
            borderRadius: {
                'xs': '6px',
                'sm': '10px',
                'md': '12px',
                'lg': '16px',
                'pill': '9999px',
            },
            boxShadow: {
                'card': '0px 4px 20px rgba(30, 32, 34, 0.06)',
            },
        },
    },
    plugins: [],
};
