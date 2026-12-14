/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#FCFFF9',
        void: '#000000',
        ink: '#1A1A1A',
        inkDeep: '#0A0A0A',
        forest: '#2C3E2D',
        slateMuted: '#6B7075',
        cyber: '#00FF85',
        magenta: '#F5005C',
        surface: '#F2F2F2',
        surfaceDark: '#141414',
        surfaceDarkAlt: '#1C1C1C',
      },
      fontFamily: {
        display: ['"Syne"', '"Space Grotesk"', 'sans-serif'],
        body: ['"Space Grotesk"', '"Roboto"', 'sans-serif'],
        mono: ['"Roboto Mono"', '"IBM Plex Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};
