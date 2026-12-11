/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#123B2A',
          50: '#EEF7F3',
          100: '#DDF4E8',
          200: '#B5E4CC',
          600: '#15966A',
          700: '#137B57',
          800: '#12533B',
          900: '#123B2A',
          950: '#0A2218',
        },
        emerald: {
          DEFAULT: '#15966A',
          50: '#EEFBF5',
          100: '#DDF4E8',
          500: '#15966A',
          600: '#117A56',
          700: '#0E6044',
        },
        mint: {
          DEFAULT: '#DDF4E8',
          soft: '#EEF9F3',
        },
        ivory: {
          DEFAULT: '#FAFAF5',
          dark: '#F3F2EA',
        },
        beige: {
          DEFAULT: '#F0EEE5',
          dark: '#E4E1D4',
        },
        charcoal: {
          DEFAULT: '#202923',
          muted: '#526057',
          subtle: '#7B8880',
        },
        amber: {
          DEFAULT: '#F4B740',
          soft: '#FEF5E1',
          dark: '#B87D0B',
        },
        coral: {
          DEFAULT: '#EA7864',
          soft: '#FDF0ED',
          dark: '#B9422E',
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
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      boxShadow: {
        subtle: '0 1px 2px 0 rgba(18, 59, 42, 0.05)',
        card: '0 4px 20px -4px rgba(18, 59, 42, 0.08), 0 1px 3px 0 rgba(18, 59, 42, 0.04)',
        elevated: '0 14px 36px -8px rgba(18, 59, 42, 0.14), 0 4px 12px -2px rgba(18, 59, 42, 0.06)',
      },
      keyframes: {
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.55' },
        },
      },
      animation: {
        'pulse-soft': 'pulse-soft 2.2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
}
