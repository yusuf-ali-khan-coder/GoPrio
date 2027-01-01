import colors from 'tailwindcss/colors';

const deprecatedColorAliases = ['lightBlue', 'warmGray', 'trueGray', 'coolGray', 'blueGray'];
const defaultColors = Object.fromEntries(
  Object.keys(colors)
    .filter((name) => !deprecatedColorAliases.includes(name))
    .map((name) => [name, colors[name]])
);

const forestPalette = {
  50: '#F0F4EA',
  100: '#E0E9D6',
  200: '#C4D5B5',
  300: '#97B27F',
  400: '#66834F',
  500: '#4E713C',
  600: '#365A31',
  700: '#2D4929',
  800: '#233B22',
  900: '#1A2E1A',
  950: '#101D11',
};

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    colors: {
      ...defaultColors,
      slate: {
        50: '#F8F6EF',
        100: '#F0EDE2',
        200: '#E3DFD0',
        300: '#D0CBB8',
        400: '#918E80',
        500: '#6D6F61',
        600: '#52564A',
        700: '#393F34',
        800: '#292F26',
        900: '#191F18',
        950: '#10140F',
      },
      blue: forestPalette,
      violet: forestPalette,
      indigo: forestPalette,
      cyan: forestPalette,
      emerald: forestPalette,
      green: forestPalette,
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
        950: '#10140F',
        900: '#1A2E1A',
        850: '#233B22',
        800: '#233B22',
        700: '#2D4929',
        600: '#365A31',
      },
      brand: {
        50: '#F0F4EA',
        100: '#E0E9D6',
        200: '#C4D5B5',
        300: '#97B27F',
        400: '#66834F',
        500: '#4E713C',
        600: '#365A31',
        700: '#2D4929',
        blue: '#365A31',
        cyan: '#4E713C',
      },
    },
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 1px 3px 0 rgba(28, 35, 23, 0.08)',
        'card-hover': '0 8px 24px -8px rgba(28, 35, 23, 0.16), 0 0 0 1px rgba(54, 90, 49, 0.18)',
        'glow-blue': '0 0 20px -8px rgba(54, 90, 49, 0.35)',
      },
    },
  },
  plugins: [],
};
