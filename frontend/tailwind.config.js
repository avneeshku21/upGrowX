/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        brand: {
          bg:      '#171614',
          surface: '#231E19',
          primary: '#FFA169',
          accent:  '#F9772B',
          muted:   '#BDB5AA',
        },
      },
      fontFamily: {
        heading: ['Poppins', 'sans-serif'],
        sans:    ['Inter', 'system-ui', 'sans-serif'],
      },
      maxWidth: {
        container: '1200px',
      },
    },
  },
  plugins: [],
}

