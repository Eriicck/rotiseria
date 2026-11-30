/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Identidad "Al Paso": rojo tomate + mostaza sobre carbón cálido
      colors: {
        brand: {
          50: '#FEF3F2', 100: '#FDE4E2', 200: '#FBCDC9', 300: '#F6A49D',
          400: '#EE6E64', 500: '#E0382D', 600: '#C42A20', 700: '#A3221A',
          800: '#861F19', 900: '#6F1E19',
        },
        mostaza: {
          100: '#FFF4CC', 200: '#FFE89A', 300: '#FFD866', 400: '#FDC52B',
          500: '#F5B301', 600: '#D89A00', 700: '#A97600',
        },
        ink: {
          DEFAULT: '#1B1714', soft: '#2A2420', muted: '#6B625B',
        },
        wa: { DEFAULT: '#25D366', dark: '#1DA851' },
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      animation: {
        'slide-up': 'slideUp 0.5s ease-out',
        'fade-in': 'fadeIn 0.35s ease-out',
      },
      keyframes: {
        slideUp: {
          '0%': { transform: 'translateY(100%)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
