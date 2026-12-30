import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: 'var(--bg-cream)',
        ivory: 'var(--bg-ivory)',
        sand: 'var(--bg-sand)',
        'sand-border': 'var(--border-sand)',
        espresso: 'var(--text-primary)',
        cocoa: 'var(--text-secondary)',
        rose: {
          DEFAULT: 'var(--accent-rose)',
          dark: 'var(--accent-rose-dark)',
        },
        gold: 'var(--accent-gold)',
        sage: 'var(--status-success)',
        amber: 'var(--status-warning)',
        terracotta: 'var(--status-error)',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(36, 29, 26, 0.04)',
        'card-hover': '0 10px 28px -10px rgba(36, 29, 26, 0.10)',
        drawer: '0 20px 48px -12px rgba(36, 29, 26, 0.16)',
      },
    },
  },
  plugins: [],
};

export default config;
