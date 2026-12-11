/** Alfabetización en IA — Tailwind mapeado a los tokens. No añadas colores ni radios fuera de aquí. */
import typography from '@tailwindcss/typography';

const color = (n) => `var(--${n})`;
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,ts,tsx}'],
  theme: {
    colors: {
      transparent: 'transparent', current: 'currentColor',
      ...Object.fromEntries(['blanco', 'niebla', 'tinta', 'grafito', 'linea', 'azul', 'azul-noche', 'azul-claro', 'carpeta', 'carpeta-borde', 'subrayador', 'visto', 'alerta'].map((n) => [n, color(n)])),
    },
    fontFamily: { texto: ['Atkinson Hyperlegible Next', 'Atkinson Hyperlegible', 'system-ui', 'sans-serif'] },
    borderRadius: { none: '0', sm: '2px', DEFAULT: '6px', md: '8px' },
    boxShadow: { none: 'none', hoja: 'var(--sombra-hoja)' },
    extend: { maxWidth: { medida: '64ch' }, spacing: { seccion: 'var(--seccion)' } },
  },
  plugins: [typography],
};
