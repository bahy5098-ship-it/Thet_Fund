/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#122624',
        teal: {
          950: '#0A2E2C',
          900: '#0F3E3A',
          800: '#155048',
          700: '#1C6459',
        },
        gold: {
          500: '#C99A45',
          400: '#D9AE64',
          100: '#F5E9D3',
        },
        sand: '#F6F5F1',
      },
      fontFamily: {
        display: ['"Sora"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(18,38,36,0.06), 0 1px 3px rgba(18,38,36,0.08)',
      },
    },
  },
  plugins: [],
};
