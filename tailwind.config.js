/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Matching myFamily/src/constants/colors.ts (Blue primary)
        primary: {
          DEFAULT: '#1E40AF', // COLORS.primary
          light: '#3B82F6',   // COLORS.primaryLight
          dark: '#1E3A8A',    // COLORS.primaryDark
          faded: 'rgba(30, 64, 175, 0.1)', // COLORS.primaryFaded
        },
        // Moving the old primary (Red) to accent or destructive if needed, 
        // effectively swapping them or just aligning with myFamily's accent
        accent: {
          DEFAULT: '#DC2626', // COLORS.accent
          light: '#EF4444',   // COLORS.accentLight
          dark: '#B91C1C',    // COLORS.accentDark
        },
        secondary: {
          DEFAULT: '#64748B', // Using slate/gray for secondary to avoid conflict or keep clean
          light: '#94A3B8',
          dark: '#475569',
        },
        success: {
          DEFAULT: '#10B981',
          light: '#D1FAE5',
        },
        warning: {
          DEFAULT: '#F59E0B',
          light: '#FEF3C7',
        },
        error: {
          DEFAULT: '#EF4444',
          light: '#FEE2E2',
        }
      },
    },
  },
  plugins: [],
}
