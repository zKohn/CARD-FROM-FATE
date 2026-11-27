/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        balatro: {
          dark: '#0c0f17',
          felt: '#103b2b',
          red: '#fe5f55',
          blue: '#00d2fc',
          gold: '#fcd34d',
          orange: '#f97316',
          purple: '#a855f7',
          void: '#6366f1',
          crimson: '#ef4444',
          card: '#f8fafc',
          cardBack: '#1e293b'
        }
      },
      fontFamily: {
        pixel: ['"Press Start 2P"', 'monospace'],
        arcade: ['"VT323"', 'monospace'],
        header: ['"Chakra Petch"', 'sans-serif'],
        body: ['"Rajdhani"', 'sans-serif'],
      }
    },
  },
  plugins: [],
}

