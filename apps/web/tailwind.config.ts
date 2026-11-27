import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          dark: '#0A261F',
          primary: '#103F32',
          secondary: '#16936A',
          emerald: '#10B981',
          accent: '#F59E0B',
          amberDark: '#D97706',
          emergency: '#DC2626',
          surface: '#FFFFFF',
          muted: '#F8FAFC',
          borderSubtle: '#E2E8F0',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          '"Noto Sans Devanagari"',
          '"Noto Sans Kannada"',
          'sans-serif',
        ],
      },
      boxShadow: {
        card: '0 4px 20px -2px rgba(16, 63, 50, 0.08)',
        hover: '0 10px 25px -5px rgba(16, 63, 50, 0.12)',
        modal: '0 25px 50px -12px rgba(15, 23, 42, 0.25)',
      },
    },
  },
  plugins: [],
};

export default config;
