import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      // All colours reference CSS custom properties
      // set from Supabase theme_tokens at runtime.
      // These are the fallback/default values.
      colors: {
        void:   'var(--color-void,   #0A0A0A)',
        paper:  'var(--color-paper,  #F5F5F0)',
        signal: 'var(--color-signal, #C8FF00)',
        ember:  'var(--color-ember,  #FF4D1C)',
        smoke:  'var(--color-smoke,  #6B6B6B)',
        depth:  'var(--color-depth,  #1A1A2E)',
      },
      fontFamily: {
        display:   ['var(--font-display,  "DIN", sans-serif)'],
        body:      ['var(--font-body,     "Iosevka Aile", sans-serif)'],
        editorial: ['var(--font-editorial,"Iosevka Etoile", serif)'],
        mono:      ['var(--font-mono,     "Iosevka", monospace)'],
      },
      borderRadius: {
        sm: 'var(--radius-sm, 4px)',
        md: 'var(--radius-md, 8px)',
        lg: 'var(--radius-lg, 12px)',
        xl: 'var(--radius-xl, 16px)',
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
      },
      // Pathway-level theme override (applied as scoped CSS vars)
      backgroundColor: {
        admin:   'var(--color-void,  #0A0A0A)',
        public:  'var(--color-paper, #F5F5F0)',
        pathway: 'var(--color-depth, #1A1A2E)',
      },
    },
  },
  plugins: [],
}

export default config
