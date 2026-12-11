# Kit de lanzamiento — Alfabetización en IA (alfabetización en IA para pymes)

Este kit es el esqueleto de un repositorio nuevo. Se copia tal cual a la raíz del repo
`alfabetizacion-ia` y Claude Code construye la web encima. Replica el sistema de
tujubilacionanticipada.com (routines, agentes, backlog, calendario, CI y correos) con
las lecciones que dejó ese proyecto ya incorporadas.

## Dónde está cada uno de los 5 entregables

| # | Entregable | Archivos |
|---|---|---|
| 1 | **Design system** (identidad propia, sin estética de plantilla ni de IA) | `docs/DESIGN-SYSTEM.md`, `src/styles/tokens.css`, `tailwind.config.mjs` |
| 2 | **Definición funcional** para Claude Code | `docs/DEFINICION-FUNCIONAL.md` (+ el prompt de arranque en `SETUP.md`, paso 3) |
| 3 | **Orquesta de agentes** con tareas programadas | `ROUTINE_MEJORA_CONTINUA.md`, `ROUTINE_PROMPT.md`, `.claude/agents/` (12 agentes), `scripts/BACKLOG.json`, `docs/PROMPTS-ROUTINES.md` |
| 4 | **Instrucciones del modelo de negocio** dentro del proyecto | `docs/MODELO-NEGOCIO.md`, `scripts/ESTRATEGIA.md` (encargos E-1 a E-3), `.claude/agents/estratega-ceo.md`, `CLAUDE.md` |
| 5 | **Automatización de LinkedIn y blog** | Blog: `ROUTINE_PROMPT.md` + `scripts/PROMPT_REDACTOR.md` + `PROMPT_VERIFICADOR.md` + `scripts/calendario.json` (90 artículos). LinkedIn: `ROUTINE_LINKEDIN.md` + `scripts/linkedin/` + agente `contenido-linkedin` |

La puesta en marcha paso a paso está en **`SETUP.md`**.

## La orquesta

| Agente | Qué hace | Cuándo |
|---|---|---|
| `analista` | Mide € y resultados de cada tarea | Cada día, primero |
| `comercial` | Borradores para leads, partners y renovaciones (nunca envía) | Cada día |
| `estratega-ceo` | Estrategia y calendario de contenido | Lunes, backlog bajo o encargo |
| `product-owner` | Convierte la estrategia en tareas | Tras el CEO |
| `ux-ui`, `seo`, `cro`, `backend`, `seguridad`, `editor` | Ejecutan tareas de su área | Hasta 6 al día |
| `instructor` | Mantiene el curso exacto y al día | Tareas del área `curso` |
| `contenido-linkedin` | Redacta los posts | Routine de LinkedIn |

## Qué cambia respecto a tujubilacionanticipada (y por qué)

1. **El cobro no depende de nadie.** Stripe cobra solo; el CEO tiene prohibido montar
   embudos que acaben en "pasarle el lead a alguien".
2. **Replanificación semanal y por backlog bajo** desde el primer día (en TJA se añadió
   tras días ejecutando 1 tarea de 5).
3. **El CEO es dueño del calendario** desde el principio (en TJA la cola se agotó 20
   días porque nadie podía escribirlo).
4. **Agente comercial con borradores en Supabase**, no en el repositorio.
5. **Un solo `npm run verificar`** para CI y routines (en TJA el build verde no bastaba).
6. **LinkedIn con una sola aprobación por semana**: un clic en el correo del lunes.

## Datos que ya están dentro
- Calendario: 90 artículos con volumen y KD de Ahrefs (ES, 2026-12-11). Las búsquedas
  de "alfabetización IA" son mínimas (40/mes), así que el SEO apunta a "IA para pymes",
  "reglamento IA", "AESIA", "ChatGPT empresa"…, y el curso se vende desde ahí. El
  canal principal al principio son los partners y tu red, no el SEO.
- Estado del art. 4 tras el Digital Omnibus, verificado en la web de la Comisión el
  2026-12-11.

## Decisiones que puedes cambiar
Nombre y dominio, precios (hipótesis), revisor del blog (estás tú: revisa de verdad o
cámbialo) y la fecha de inicio del calendario (12 de diciembre de 2026; se mueve con `npm run calendario -- --desde AAAA-MM-DD`).
