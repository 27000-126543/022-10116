/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
      padding: '24px',
      screens: {
        '2xl': '1440px',
      },
    },
    extend: {
      colors: {
        primary: {
          50: '#E8F3FF',
          100: '#B9DBFF',
          200: '#8AC2FF',
          300: '#5AAAFF',
          400: '#2B91FF',
          500: '#165DFF',
          600: '#0E42D2',
          700: '#0A2BA0',
          800: '#061D6E',
          900: '#03103C',
        },
        success: {
          50: '#E8FFEA',
          100: '#B3FAB8',
          200: '#7EF587',
          300: '#49F055',
          400: '#14EB24',
          500: '#00B42A',
          600: '#008F1F',
          700: '#006A17',
          800: '#00450E',
          900: '#002006',
        },
        warning: {
          50: '#FFF3E8',
          100: '#FFD9B3',
          200: '#FFBF7E',
          300: '#FFA549',
          400: '#FF8B14',
          500: '#FF7D00',
          600: '#CC6400',
          700: '#994B00',
          800: '#663200',
          900: '#331900',
        },
        danger: {
          50: '#FFECE8',
          100: '#FCC5B9',
          200: '#FA9E8A',
          300: '#F7775B',
          400: '#F5502C',
          500: '#F53F3F',
          600: '#CB2626',
          700: '#A21919',
          800: '#780F0F',
          900: '#4F0808',
        },
        neutral: {
          50: '#F7F8FA',
          100: '#F2F3F5',
          200: '#E5E6EB',
          300: '#C9CDD4',
          400: '#86909C',
          500: '#4E5969',
          600: '#272E3B',
          700: '#1D2129',
          800: '#0F1115',
          900: '#07080A',
        },
      },
      fontFamily: {
        sans: ['"Noto Sans SC"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(0, 0, 0, 0.08), 0 2px 6px rgba(0, 0, 0, 0.06)',
        'card-hover': '0 4px 12px rgba(0, 0, 0, 0.1), 0 8px 24px rgba(0, 0, 0, 0.08)',
        dropdown: '0 8px 24px rgba(0, 0, 0, 0.12), 0 4px 8px rgba(0, 0, 0, 0.08)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'slide-in-right': 'slideInRight 0.3s ease-out',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
        'number-roll': 'numberRoll 0.8s ease-out',
        'stagger-1': 'stagger1 0.5s ease-out 0.1s both',
        'stagger-2': 'stagger2 0.5s ease-out 0.2s both',
        'stagger-3': 'stagger3 0.5s ease-out 0.3s both',
        'stagger-4': 'stagger4 0.5s ease-out 0.4s both',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        },
        numberRoll: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        stagger1: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        stagger2: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        stagger3: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        stagger4: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      borderRadius: {
        lg: '8px',
        xl: '12px',
        '2xl': '16px',
      },
    },
  },
  plugins: [],
};
