/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Rooted in Android Blueprint2 (#6A45DE royal violet, #A681F3 soft violet, #F9F7FF canvas, #EC4899 subtle accent)
        brand: {
          50: '#f5f2ff',
          100: '#ebe5ff',
          200: '#d8cdff',
          300: '#bca6fa',
          400: '#a681f3',
          500: '#855ee9',
          600: '#6a45de',
          700: '#5936c4',
          800: '#492da0',
          900: '#3b267d',
          950: '#23144d',
        },
        accent: {
          50: '#fdf2f8',
          100: '#fce7f3',
          200: '#fbcfe8',
          500: '#ec4899',
          600: '#db2777',
        },
        canvas: {
          DEFAULT: '#f9f7ff',
          dark: '#0e0f1a',
        },
        surface: {
          DEFAULT: '#ffffff',
          muted: '#f4f1fa',
          dark: '#161829',
          'dark-muted': '#1d2036',
        },
        line: {
          DEFAULT: '#e7e2f1',
          strong: '#d5cce6',
          dark: '#272b45',
          'dark-strong': '#343a5c',
        },
        ink: {
          DEFAULT: '#14121f',
          secondary: '#454059',
          muted: '#716b85',
          dark: '#f2f0fa',
          'dark-secondary': '#c2bdd4',
          'dark-muted': '#8f8aa6',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'Segoe UI', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'Consolas', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(20, 18, 31, 0.03), 0 2px 10px -2px rgba(106, 69, 222, 0.04)',
        'card-hover': '0 4px 12px rgba(20, 18, 31, 0.05), 0 8px 20px -4px rgba(106, 69, 222, 0.1)',
        elevated: '0 12px 32px -8px rgba(20, 18, 31, 0.14), 0 4px 12px rgba(106, 69, 222, 0.07)',
        focus: '0 0 0 3px rgba(106, 69, 222, 0.16)',
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1.125rem',
        '3xl': '1.5rem',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'slide-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in-right': {
          '0%': { opacity: '0', transform: 'translateX(16px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        'fade-in': 'fade-in 180ms ease-out',
        'slide-up': 'slide-up 240ms cubic-bezier(0.22, 1, 0.36, 1)',
        'slide-in-right': 'slide-in-right 220ms cubic-bezier(0.22, 1, 0.36, 1)',
        'scale-in': 'scale-in 180ms cubic-bezier(0.22, 1, 0.36, 1)',
        shimmer: 'shimmer 1.6s linear infinite',
      },
    },
  },
  plugins: [],
};
