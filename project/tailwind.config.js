/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
        primary: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
        inter: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
      },
      colors: {
        // Midnight Slate + Emerald Green Design System Tokens
        midnight: {
          bg: '#0B1220',
          main: '#0B1220',
          sidebar: '#101A2B',
          header: '#111C2E',
          card: '#172438',
          surface: '#1C2B40',
          input: '#1C2B40',
          border: '#29394F',
          divider: '#26364B',
          primary: '#10B981',
          'primary-hover': '#34D399',
          emerald: '#10B981',
          'emerald-hover': '#34D399',
          text: '#F1F5F9',
          'text-primary': '#F1F5F9',
          'text-secondary': '#A7B4C5',
          'text-muted': '#8291A5',
        },
        // Mapped Slate Palette to Exact Midnight Slate Values for seamless app-wide propagation
        slate: {
          50: '#F8FAFC',
          100: '#F1F5F9', // Primary Text: #F1F5F9
          200: '#E2E8F0',
          300: '#A7B4C5', // Secondary Text: #A7B4C5
          400: '#8291A5', // Muted Text: #8291A5
          500: '#64748B',
          600: '#475569',
          650: '#26364B', // Dividers: #26364B
          700: '#29394F', // Borders: #29394F
          750: '#1C2B40', // Secondary Surfaces & Inputs: #1C2B40
          800: '#172438', // Dashboard Cards: #172438
          850: '#111C2E', // Header: #111C2E
          900: '#101A2B', // Sidebar: #101A2B
          950: '#0B1220', // Main Background: #0B1220
        },
        emerald: {
          50: '#ecfdf5',
          100: '#d1fae5',
          200: '#a7f3d0',
          300: '#6ee7b7',
          400: '#34D399', // Emerald Hover: #34D399
          500: '#10B981', // Primary Emerald: #10B981
          600: '#059669',
          700: '#047857',
          800: '#065f46',
          900: '#064e3b',
          950: '#022c22',
        },
        brand: {
          50: '#ecfeff',
          100: '#cffafe',
          200: '#a5f3fc',
          300: '#67e8f9',
          400: '#22d3ee',
          500: '#06b6d4',
          600: '#0891b2',
          700: '#0e7490',
          800: '#155e75',
          900: '#164e63',
        },
      },
      animation: {
        'toast-in': 'toastIn 0.3s ease-out forwards',
        'fade-in': 'fadeIn 0.2s ease-out forwards',
        'slide-up': 'slideUp 0.3s ease-out forwards',
      },
      keyframes: {
        toastIn: {
          '0%': { transform: 'translateY(8px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(12px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
