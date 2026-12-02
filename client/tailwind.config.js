/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f4f2ff',
          100: '#ebe7ff',
          200: '#d9d2ff',
          300: '#bcacff',
          400: '#9b7dff',
          500: '#7c4dff',
          600: '#6a2ef5',
          700: '#5a1fd6',
          800: '#4a1cae',
          900: '#3e1b8b',
          950: '#250d5f',
        },
        ink: {
          900: '#120b2e',
          800: '#1c1440',
          700: '#2b2156',
          600: '#443a6b',
          500: '#655c88',
          400: '#857da3',
          300: '#aaa4c2',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['"Sora"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 40px -12px rgba(76, 41, 195, 0.25)',
        glow: '0 0 60px -10px rgba(124, 77, 255, 0.55)',
        card: '0 20px 60px -25px rgba(37, 13, 95, 0.35)',
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #6a2ef5 0%, #7c4dff 45%, #38bdf8 100%)',
        'soft-gradient': 'linear-gradient(135deg, #f4f2ff 0%, #ffffff 50%, #eef6ff 100%)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-18px)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-28px) rotate(6deg)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.45', transform: 'scale(1)' },
          '50%': { opacity: '0.75', transform: 'scale(1.08)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        gradientMove: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        floatSlow: 'floatSlow 9s ease-in-out infinite',
        pulseGlow: 'pulseGlow 7s ease-in-out infinite',
        shimmer: 'shimmer 2.5s linear infinite',
        gradientMove: 'gradientMove 12s ease infinite',
      },
    },
  },
  plugins: [],
};
