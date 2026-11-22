/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#030712',
          900: '#050B1F', // Midnight navy
          800: '#0B1536',
          700: '#14224F',
          600: '#1F316D',
        },
        cyan: {
          DEFAULT: '#22D3EE',
          glow: 'rgba(34, 211, 238, 0.4)',
        },
        blueprint: {
          line: 'rgba(34, 211, 238, 0.15)',
          grid: 'rgba(34, 211, 238, 0.08)',
          glow: 'rgba(34, 211, 238, 0.25)',
          border: 'rgba(56, 189, 248, 0.3)',
        },
        room: {
          hod: '#F59E0B',        // amber
          staff: '#8B5CF6',      // violet
          lab: '#10B981',        // green
          washroom: '#14B8A6',   // teal
          classroom: '#38BDF8',  // light cyan/blue
          seminar: '#EC4899',    // pink
          stairs: '#6366F1',     // indigo
          lift: '#F43F5E',       // rose
          exit: '#22C55E',       // bright green
          facility: '#A855F7',   // purple
        },
      },
      fontFamily: {
        heading: ['"Space Grotesk"', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'grid-scroll': 'grid-scroll 20s linear infinite',
        'radar-sweep': 'radar-sweep 4s linear infinite',
      },
      keyframes: {
        'grid-scroll': {
          '0%': { transform: 'translateY(0)' },
          '100%': { transform: 'translateY(40px)' },
        },
        'radar-sweep': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
      },
    },
  },
  plugins: [],
};
