
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // CareerCraft AI — 60/30/10 Brand Palette
        // brand: {
        //   // 30% — Secondary: Deep Navy
        //   dark: '#101B33',
        //   darker: '#0B1428',
        //   navy: '#101B33',

        //   // 10% — Accent: Electric Blue
        //   accent: '#3678F6',
        //   'accent-light': '#5B91FF',
        //   'accent-dark': '#245DCC',

        //   // 60% — Primary: Soft White
        //   bg: '#F5F7FC',
        //   white: '#FFFFFF',

        //   // Text and supporting colors
        //   text: '#101B33',
        //   muted: '#64748B',
        //   border: '#E2E8F0',

        //   // Semantic colors
        //   success: '#16B88A',
        //   error: '#EF4444',
        //   warning: '#F59E0B',
        // },



  brand: {
    // 30% - Deep Forest Green
    dark: '#142D24',
    darker: '#0D2019',
    navy: '#142D24',

    // 10% - Emerald Green
    accent: '#10B981',
    'accent-light': '#34D399',
    'accent-dark': '#059669',

    // 60% - Soft Natural White
    bg: '#F5F7F2',
    white: '#FFFFFF',

    // Text and supporting colors
    text: '#142D24',
    muted: '#718078',
    border: '#E1E8E1',

    // Semantic colors
    success: '#10B981',
    error: '#EF4444',
    warning: '#F59E0B',
  },


      },

      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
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
      },

      spacing: {
        '18': '4.5rem',
        '72': '18rem',
        '80': '20rem',
        '88': '22rem',
        '96': '24rem',
      },

      borderRadius: {
        xl: '0.75rem',
        '2xl': '1rem',
        '3xl': '1.5rem',
      },

      boxShadow: {
        soft: '0 2px 8px 0 rgba(16,27,51,0.06)',
        card: '0 4px 16px 0 rgba(16,27,51,0.08)',
        modal: '0 16px 48px 0 rgba(16,27,51,0.16)',
      },

      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'slide-down': 'slideDown 0.3s ease-out',
        'spin-slow': 'spin 2s linear infinite',
      },

      keyframes: {
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideUp: {
          from: {
            opacity: '0',
            transform: 'translateY(8px)',
          },
          to: {
            opacity: '1',
            transform: 'translateY(0)',
          },
        },
        slideDown: {
          from: {
            opacity: '0',
            transform: 'translateY(-8px)',
          },
          to: {
            opacity: '1',
            transform: 'translateY(0)',
          },
        },
      },
    },
  },
  plugins: [],
};
