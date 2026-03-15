/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#fff4e6',
          100: '#ffe0b2',
          200: '#ffcc80',
          300: '#ffb74d',
          400: '#ffa726',
          500: '#ff6b00',
          600: '#e65100',
          700: '#bf360c',
        },
        dark: {
          900: '#0a0a0f',
          800: '#12121a',
          700: '#1a1a2e',
          600: '#16213e',
          500: '#0f3460',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Poppins', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'hero-gradient':    'linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 40%, #16213e 70%, #0f3460 100%)',
        'card-gradient':    'linear-gradient(145deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)',
        'orange-gradient':  'linear-gradient(135deg, #ff6b00 0%, #ee0979 100%)',
        'purple-gradient':  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        'teal-gradient':    'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
        'gold-gradient':    'linear-gradient(135deg, #f7971e 0%, #ffd200 100%)',
      },
      boxShadow: {
        'glow':        '0 0 20px rgba(255, 107, 0, 0.3)',
        'glow-lg':     '0 0 40px rgba(255, 107, 0, 0.4)',
        'card':        '0 4px 24px rgba(0,0,0,0.08)',
        'card-hover':  '0 12px 40px rgba(0,0,0,0.15)',
        'glass':       '0 8px 32px rgba(0,0,0,0.12)',
        'inner-glow':  'inset 0 1px 0 rgba(255,255,255,0.1)',
      },
      animation: {
        'float':        'float 6s ease-in-out infinite',
        'pulse-slow':   'pulse 4s cubic-bezier(0.4,0,0.6,1) infinite',
        'shimmer':      'shimmer 2s linear infinite',
        'slide-up':     'slideUp 0.5s ease-out',
        'fade-in':      'fadeIn 0.4s ease-out',
        'bounce-soft':  'bounceSoft 2s infinite',
      },
      keyframes: {
        float:      { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
        shimmer:    { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
        slideUp:    { '0%': { opacity: 0, transform: 'translateY(20px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
        fadeIn:     { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        bounceSoft: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-5px)' } },
      },
      backdropBlur: { xs: '2px' },
      borderRadius: { '2xl': '1rem', '3xl': '1.5rem', '4xl': '2rem' },
    }
  },
  plugins: []
};
