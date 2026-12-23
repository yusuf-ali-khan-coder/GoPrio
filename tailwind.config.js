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
          950: '#000000',
          900: '#0A0A0A',
          850: '#121212',
          800: '#1A1A1A',
          700: '#242424',
          600: '#333333',
        },
        brand: {
          50: '#FFFFFF',
          100: '#F2F2F2',
          200: '#E5E5E5',
          300: '#D4D4D4',
          400: '#B3B3B3',
          500: '#8A8A8A',
          600: '#525252',
          700: '#333333',
          blue: '#FFFFFF',
          cyan: '#B3B3B3',
        },
      },
      boxShadow: {
        'card': '0 1px 2px 0 rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.04)',
        'card-hover': '0 8px 24px -8px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(255, 255, 255, 0.14)',
        'glow-violet': '0 0 20px -6px rgba(255, 255, 255, 0.12)',
        'glow-blue': '0 0 20px -6px rgba(255, 255, 255, 0.1)',
      },
    },
  },
  plugins: [],
};
