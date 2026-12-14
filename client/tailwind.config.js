/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        // Elegant serif for headings, product names and editorial sections.
        serif: ['"Cormorant Garamond"', 'Georgia', 'Cambria', 'Times New Roman', 'serif'],
        // Clean sans-serif for navigation, buttons, forms and body copy.
        sans: ['Jost', 'Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      colors: {
        cream: '#F8F5EC',
        ivory: '#FDFBF6',
        beige: '#E9DFCE',
        sand: '#F1EADD',
        gold: {
          DEFAULT: '#B99A5B',
          dark: '#9E7F44',
          soft: '#D9C79B',
          tint: '#EFE6D4',
        },
        brown: {
          DEFAULT: '#49351F',
          light: '#6B5232',
          deep: '#33240F',
        },
        ink: '#2B2118',
        muted: '#8A7A63',
        line: '#E4DAC5',
      },
      letterSpacing: {
        luxe: '0.18em',
        wider2: '0.28em',
      },
      maxWidth: {
        shell: '1320px',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(73,53,31,0.04), 0 18px 40px -28px rgba(73,53,31,0.35)',
        card: '0 24px 60px -40px rgba(73,53,31,0.55)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.97)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'slide-in-right': {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.6s cubic-bezier(0.16, 1, 0.3, 1) both',
        'fade-in': 'fade-in 0.5s ease-out both',
        'scale-in': 'scale-in 0.3s ease-out both',
        'slide-in-right': 'slide-in-right 0.35s cubic-bezier(0.16, 1, 0.3, 1) both',
        marquee: 'marquee 40s linear infinite',
      },
      transitionTimingFunction: {
        luxe: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
}
