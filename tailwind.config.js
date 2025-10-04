/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}"
  ],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        // Soft-light theme colors
        background: {
          DEFAULT: 'hsl(220 20% 98%)', // Light background
          dark: 'hsl(220 40% 6%)'      // Dark background
        },
        surface: {
          DEFAULT: 'hsl(0 0% 100%)',   // White surface
          elevated: 'hsl(220 16% 96%)', // Elevated surface
          dark: 'hsl(220 30% 10%)',     // Dark surface
          darkElevated: 'hsl(220 25% 14%)' // Dark elevated surface
        },
        border: {
          DEFAULT: 'hsl(220 13% 88%)',  // Light border
          dark: 'hsl(220 15% 20%)'      // Dark border
        },
        text: {
          primary: 'hsl(220 30% 20%)',   // Primary text
          secondary: 'hsl(220 10% 45%)', // Secondary text
          disabled: 'hsl(220 8% 65%)',   // Disabled text
          darkPrimary: 'hsl(0 0% 95%)',  // Dark primary text
          darkSecondary: 'hsl(0 0% 70%)', // Dark secondary text
          darkDisabled: 'hsl(0 0% 45%)'   // Dark disabled text
        },
        // Brand colors
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
          DEFAULT: '#0F52BA', // Brand blue
          accent: '#B388FF'   // Accent purple
        },
        // Ethical/Sustainability colors
        ethical: {
          green: '#10b981',
          earth: '#84cc16',
          ocean: '#06b6d4',
          forest: '#059669'
        },
        // Gift status colors
        status: {
          idea: '#f59e0b',      // Amber
          purchased: '#3b82f6', // Blue
          wrapped: '#8b5cf6',   // Violet
          shipped: '#06b6d4',   // Cyan
          delivered: '#10b981', // Green
          given: '#059669'      // Dark green
        },
        // Priority colors
        priority: {
          low: '#10b981',    // Green
          medium: '#f59e0b', // Amber
          high: '#ef4444'    // Red
        }
      },
      fontFamily: {
        sans: [
          'Inter',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'sans-serif'
        ],
        display: [
          'Playfair Display',
          'serif'
        ],
        mono: [
          'JetBrains Mono',
          'monospace'
        ]
      },
      fontSize: {
        xs: ['0.75rem', { lineHeight: '1rem' }],
        sm: ['0.875rem', { lineHeight: '1.25rem' }],
        base: ['1rem', { lineHeight: '1.5rem' }],
        lg: ['1.125rem', { lineHeight: '1.75rem' }],
        xl: ['1.25rem', { lineHeight: '1.75rem' }],
        '2xl': ['1.5rem', { lineHeight: '2rem' }],
        '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
        '4xl': ['2.25rem', { lineHeight: '2.5rem' }],
        '5xl': ['3rem', { lineHeight: '1' }],
        '6xl': ['3.75rem', { lineHeight: '1' }],
        '7xl': ['4.5rem', { lineHeight: '1' }],
        '8xl': ['6rem', { lineHeight: '1' }],
        '9xl': ['8rem', { lineHeight: '1' }]
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'fade-out': 'fadeOut 0.5s ease-in-out',
        'slide-in-up': 'slideInUp 0.3s ease-out',
        'slide-in-down': 'slideInDown 0.3s ease-out',
        'slide-in-left': 'slideInLeft 0.3s ease-out',
        'slide-in-right': 'slideInRight 0.3s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
        'bounce-in': 'bounceIn 0.5s ease-out',
        'shake': 'shake 0.5s ease-in-out',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'gradient': 'gradient 3s ease infinite'
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' }
        },
        fadeOut: {
          '0%': { opacity: '1' },
          '100%': { opacity: '0' }
        },
        slideInUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' }
        },
        slideInDown: {
          '0%': { transform: 'translateY(-10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' }
        },
        slideInLeft: {
          '0%': { transform: 'translateX(-10px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' }
        },
        slideInRight: {
          '0%': { transform: 'translateX(10px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' }
        },
        scaleIn: {
          '0%': { transform: 'scale(0.9)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' }
        },
        bounceIn: {
          '0%': { transform: 'scale(0.3)', opacity: '0' },
          '50%': { transform: 'scale(1.05)' },
          '70%': { transform: 'scale(0.9)' },
          '100%': { transform: 'scale(1)', opacity: '1' }
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '10%, 30%, 50%, 70%, 90%': { transform: 'translateX(-5px)' },
          '20%, 40%, 60%, 80%': { transform: 'translateX(5px)' }
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 5px rgba(15, 82, 186, 0.5)' },
          '50%': { boxShadow: '0 0 20px rgba(15, 82, 186, 0.8)' }
        },
        gradient: {
          '0%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
          '100%': { backgroundPosition: '0% 50%' }
        }
      },
      backdropBlur: {
        xs: '2px',
        sm: '4px',
        DEFAULT: '8px',
        md: '12px',
        lg: '16px',
        xl: '24px'
      },
      boxShadow: {
        'soft': '0 2px 15px -3px rgba(0, 0, 0, 0.07), 0 10px 20px -2px rgba(0, 0, 0, 0.04)',
        'soft-lg': '0 10px 25px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        'soft-xl': '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
        'inner-soft': 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)',
        'glow-primary': '0 0 20px rgba(15, 82, 186, 0.3)',
        'glow-ethical': '0 0 20px rgba(16, 185, 129, 0.3)'
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem'
      },
      maxWidth: {
        '8xl': '88rem',
        '9xl': '96rem'
      },
      minHeight: {
        'screen-1/2': '50vh',
        'screen-1/3': '33.333vh',
        'screen-2/3': '66.666vh'
      },
      zIndex: {
        'dropdown': '1000',
        'sticky': '1020',
        'fixed': '1030',
        'modal-backdrop': '1040',
        'modal': '1050',
        'popover': '1060',
        'tooltip': '1070'
      }
    }
  },
  plugins: [
    require('@tailwindcss/forms')({
      strategy: 'class'
    }),
    require('@tailwindcss/typography'),
    require('@tailwindcss/aspect-ratio'),
    require('@tailwindcss/container-queries'),
    
    // Custom plugin for ethical theming
    function({ addComponents, theme }) {
      addComponents({
        '.ethical-gradient': {
          background: `linear-gradient(135deg, ${theme('colors.primary.DEFAULT')} 0%, ${theme('colors.primary.accent')} 100%)`,
        },
        '.ethical-glow': {
          boxShadow: `0 0 20px rgba(15, 82, 186, 0.3)`,
        },
        '.ethical-border': {
          borderColor: theme('colors.primary.DEFAULT'),
          borderWidth: '2px',
          borderStyle: 'solid',
        },
        '.glass-effect': {
          backdropFilter: 'blur(10px)',
          backgroundColor: 'rgba(255, 255, 255, 0.8)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
        },
        '.dark-glass-effect': {
          backdropFilter: 'blur(10px)',
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
        }
      });
    }
  ]
};