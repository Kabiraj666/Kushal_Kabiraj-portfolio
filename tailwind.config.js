/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          bg: '#030303',
          card: '#0c0c0e',
          cardLight: '#16161a',
          border: '#222226'
        },
        primary: {
          DEFAULT: '#ff003c', // Vibrant Red
          dark: '#b3002a',
          light: '#ff3366',
          glow: '#ff003c33' // Red glow transparency
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['"Sora"', '"Plus Jakarta Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        'red-glow': '0 0 15px rgba(255, 0, 60, 0.15)',
        'red-glow-strong': '0 0 25px rgba(255, 0, 60, 0.4)',
        'red-glow-btn': '0 0 20px rgba(255, 0, 60, 0.35)',
      },
      backgroundImage: {
        'radial-glow': 'radial-gradient(circle at 50% 50%, var(--tw-gradient-stops))',
      },
      animation: {
        'spin-slow': 'spin 12s linear infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
        'float-reverse': 'float-reverse 8s ease-in-out infinite',
        'grid-drift': 'grid-drift 6s linear infinite',
        'scan-sweep': 'scan-sweep 9s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-15px)' },
        },
        'float-reverse': {
          '0%, 100%': { transform: 'translateY(0px) scale(1)' },
          '50%': { transform: 'translateY(15px) scale(0.95)' },
        },
        'grid-drift': {
          '0%': { backgroundPosition: '0 0' },
          '100%': { backgroundPosition: '0 3.5rem' },
        },
        'scan-sweep': {
          '0%, 100%': { transform: 'translateY(-10%)' },
          '50%': { transform: 'translateY(110%)' },
        },
      }
    },
  },
  plugins: [],
}
