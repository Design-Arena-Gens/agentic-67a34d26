import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
    './lib/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        midnight: '#0f172a',
        nebula: '#1d4ed8',
        aurora: '#22d3ee',
        ember: '#f97316',
      },
    },
  },
  plugins: [],
};

export default config;
