/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        mcafee: {
          canvas: '#FAF9F7',
          card: '#FFFFFF',
          border: '#E7E5E4',
          borderSoft: '#E5E2DC',
          stone: '#D6D3D1',
          espresso: '#1C1917',
          slate: '#57534E',
          muted: '#78716C',
          crimson: '#B91C1C',
          crimsonHover: '#991B1B',
          crimsonSoft: '#FEF2F2',
          plum: '#6D28D9',
          plumSoft: '#F5F3FF',
          champagne: '#B8924A',
          mint: '#ECFDF5',
          mintText: '#065F46',
          mintBorder: '#A7F3D0',
          amberSoft: '#FFFBEB',
          amberText: '#92400E',
          amberBorder: '#FDE68A',
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'Menlo', 'Consolas', 'monospace']
      },
      boxShadow: {
        'luxury-sm': '0 2px 8px -2px rgba(28, 25, 23, 0.04), 0 1px 3px 0 rgba(28, 25, 23, 0.02)',
        'luxury-card': '0 12px 40px -12px rgba(28, 25, 23, 0.08), 0 2px 6px -1px rgba(28, 25, 23, 0.03)',
        'luxury-hover': '0 16px 40px -8px rgba(28, 25, 23, 0.12), 0 4px 12px 0 rgba(28, 25, 23, 0.04)',
        'crimson-btn': '0 8px 20px -6px rgba(185, 28, 28, 0.35)',
        'crimson-hover': '0 12px 28px -6px rgba(185, 28, 28, 0.45)',
        'luxury-modal': '0 25px 60px -15px rgba(28, 25, 23, 0.18), 0 4px 16px 0 rgba(28, 25, 23, 0.05)',
      }
    },
  },
  plugins: [],
}
