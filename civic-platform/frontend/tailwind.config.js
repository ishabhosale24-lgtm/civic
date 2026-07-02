/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Municipal / civic palette: deep slate-blue for authority, amber for alerts, moss for resolved
        civic: {
          navy: '#1B2A4A',
          slate: '#3D5170',
          amber: '#D98E04',
          moss: '#3F6B4C',
          rust: '#B0492B',
          paper: '#F6F4EF',
        },
      },
      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        body: ['"Inter"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
