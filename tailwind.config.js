/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        boho: {
          terracotta: '#BC6C29',
          teal: '#29505B',
          mist: '#D8E1E3',
        },
        obsidian: {
          DEFAULT: '#0F1E23',
          surface: '#162A30',
          elevated: '#1D3740',
        },
        forest: {
          DEFAULT: '#29505B',
          50: '#F1F5F6',
          100: '#D8E1E3',
          200: '#B8CBD0',
          600: '#29505B',
          700: '#22434D',
          800: '#1B363E',
          900: '#152930',
          950: '#0F1E23',
        },
        emerald: {
          DEFAULT: '#BC6C29',
          50: '#FDF5EE',
          100: '#D8E1E3',
          400: '#D48442',
          500: '#BC6C29',
          600: '#A35B20',
          700: '#874917',
        },
        mint: {
          DEFAULT: '#D8E1E3',
          soft: '#EBF0F1',
        },
        ivory: {
          DEFAULT: '#FAF7F2',
          dark: '#F1ECE3',
        },
        beige: {
          DEFAULT: '#D8E1E3',
          dark: '#C1CFD2',
        },
        charcoal: {
          DEFAULT: '#1D2C31',
          muted: '#4B6168',
          subtle: '#758A91',
        },
        amber: {
          DEFAULT: '#BC6C29',
          soft: 'rgba(188, 108, 41, 0.16)',
          dark: '#9B561E',
        },
        coral: {
          DEFAULT: '#BC6C29',
          soft: 'rgba(188, 108, 41, 0.15)',
          dark: '#9B561E',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        heading: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'Plus Jakarta Sans', 'Inter', 'sans-serif'],
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      boxShadow: {
        subtle: '0 1px 2px 0 rgba(15, 30, 35, 0.22)',
        card: '0 8px 30px -6px rgba(15, 30, 35, 0.42), 0 1px 3px 0 rgba(216, 225, 227, 0.08)',
        elevated: '0 20px 50px -12px rgba(15, 30, 35, 0.6), 0 0 24px -4px rgba(188, 108, 41, 0.2)',
        glow: '0 0 40px -8px rgba(188, 108, 41, 0.35)',
      },
      keyframes: {
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.55' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
      animation: {
        'pulse-soft': 'pulse-soft 2.2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float-slow': 'float-slow 6s ease-in-out infinite',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
}
