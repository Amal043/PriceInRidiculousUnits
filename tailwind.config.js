/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Space Grotesk"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
      },
      colors: {
        canvas: '#FAFAFA',
        ink: '#18181B',
      },
      boxShadow: {
        brutal: '4px 4px 0px #18181B',
        'brutal-lg': '6px 6px 0px #18181B',
        'brutal-sm': '2px 2px 0px #18181B',
      },
    },
  },
  plugins: [],
};
