/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        porcelain: '#FAF7F2',
        cream: '#F4EDE3',
        sand: '#E6DDD0',
        espresso: '#2B2623',
        taupe: '#7A6F67',
        terracotta: '#C86D51',
        'terracotta-soft': '#F4DDD4',
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        editorial: '0 4px 20px rgba(43, 38, 35, 0.05)',
        card: '0 10px 30px rgba(43, 38, 35, 0.12)',
      },
    },
  },
  plugins: [],
};
