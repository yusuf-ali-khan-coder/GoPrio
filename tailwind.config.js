/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      colors: {
        surface: {
          canvas: 'rgb(var(--bg-canvas) / <alpha-value>)',
          sidebar: 'rgb(var(--bg-sidebar) / <alpha-value>)',
          card: 'rgb(var(--bg-card) / <alpha-value>)',
          elevated: 'rgb(var(--bg-elevated) / <alpha-value>)',
          hover: 'rgb(var(--bg-hover) / <alpha-value>)',
        },
        line: {
          subtle: 'rgb(var(--border-subtle) / var(--border-subtle-alpha))',
          strong: 'rgb(var(--border-strong) / var(--border-strong-alpha))',
        },
        navy: {
          950: '#050814',
          900: '#070B19',
          850: '#0C1222',
          800: '#11182C',
          700: '#1A243F',
          600: '#253254',
        },
        brand: {
          50: '#F5F3FF',
          100: '#EDE9FE',
          200: '#DDD6FE',
          300: '#C4B5FD',
          400: '#A78BFA',
          500: '#8B5CF6',
          600: '#7C3AED',
          700: '#6D28D9',
          blue: '#3B82F6',
          cyan: '#06B6D4',
        },
      },
      boxShadow: {
        'card': '0 1px 2px 0 rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(255, 255, 255, 0.04)',
        'card-hover': '0 8px 24px -8px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(139, 92, 246, 0.25)',
        'glow-violet': '0 0 28px -6px rgba(124, 58, 237, 0.45)',
        'glow-blue': '0 0 28px -6px rgba(59, 130, 246, 0.4)',
      },
    },
  },
  plugins: [],
};
