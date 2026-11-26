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
          primary: '#103F32',
          secondary: '#16936A',
          accent: '#F59E0B',
          emergency: '#DC2626',
        },
      },
    },
  },
  plugins: [],
};

export default config;
