/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          light: '#dbeafe',
          DEFAULT: '#2563eb',
          dark: '#1d4ed8',
        },
        gym: {
          primary: '#2563eb',
          accent: '#f59e0b',
          dark: '#0b1220',
          card: '#131b2e',
        },
        success: '#16a34a',
        danger: '#dc2626',
        warning: '#f59e0b',
        info: '#3b82f6',
        sidebar: {
          bg: '#0f172a',
          fg: '#cbd5e1',
        },
        stage: {
          new: '#475569',
          contacted: '#0891b2',
          visited: '#7c3aed',
          trial: '#d97706',
          joined: '#16a34a',
          lost: '#dc2626',
        },
      },
      fontFamily: {
        sans: ['Roboto', 'system-ui', 'sans-serif'],
        display: ['Montserrat', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        sm: '7px',
        md: '10px',
        lg: '16px',
      },
      boxShadow: {
        xs: '0 1px 2px rgba(16,24,40,.05)',
        sm: '0 1px 3px rgba(16,24,40,.08), 0 1px 2px rgba(16,24,40,.04)',
        md: '0 4px 12px rgba(16,24,40,.08), 0 2px 4px rgba(16,24,40,.04)',
        lg: '0 20px 25px -5px rgba(0,0,0,.15)',
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        }
      }
    },
  },
  plugins: [],
}
