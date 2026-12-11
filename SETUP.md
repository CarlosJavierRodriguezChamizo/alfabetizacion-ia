# SETUP — Alfabetización en IA (alfabetizacionenia.com)
## Stack: Astro + Vercel + Supabase + Stripe + Resend + Claude Code Routines + GitHub Actions

Orden recomendado. Cada paso dice quién lo hace: **tú** (propietario) o **Claude Code**.

```
Claude Code Routines (nube de Anthropic)
  ├── 08:00  Publicación diaria   → ROUTINE_PROMPT.md       → blog (+1 actualización)
  ├── 14:00  Mejora continua      → ROUTINE_MEJORA_CONTINUA → analista → comercial → CEO/PO
  │                                                            → ux/seo/cro/backend/seguridad/editor/instructor
  └── Lun 09:10 LinkedIn semanal  → ROUTINE_LINKEDIN.md     → Supermetrics (1 aprobación)
          │ push a main
          ▼
GitHub Actions
  ├── deploy.yml  → npm run verificar → espera a Vercel → IndexNow → correo (Resend)
  ├── datos.yml   → 05:00 diario: Search Console + cifras de negocio agregadas → scripts/datos/
  └── fuentes.yml → lunes 04:00: fuentes oficiales → scripts/fuentes/
```

---

## PASO 1 — Dominio (tú)
El dominio es **alfabetizacionenia.com** y la marca es «Alfabetización en IA» desde el 11-12-2026. Está
comprado en Vercel (11-12-2026, renovación automática); no se usa ningún `.es`. Busca
«Alfabetización en IA» en la OEPM y la EUIPO antes de vender: es una expresión descriptiva y como
palabra sola no se puede registrar; con el logotipo, quizá. Si más adelante cambia el dominio, se edita en `src/consts.ts` y en
todo lo que devuelva `git grep alfabetizacionenia`.

## PASO 2 — Repositorio (tú)
1. Repo: `CarlosJavierRodriguezChamizo/alfabetizacion-ia`. Es **público** por decisión del propietario: cualquiera puede leer el curso y las respuestas de la evaluación. Se cambia en GitHub → Settings → General.
2. Copia dentro el contenido de este kit (incluidas las carpetas ocultas `.claude/` y
   `.github/`) y haz el primer commit en `main`.

## PASO 3 — Construir la Fase 1 (Claude Code, sesión manual)
Abre Claude Code con los repos `alfabetizacion-ia` **y** `tujubilacionanticipada` (para portar
los scripts) y pega:

```
Lee CLAUDE.md, docs/MODELO-NEGOCIO.md, docs/DEFINICION-FUNCIONAL.md y docs/DESIGN-SYSTEM.md
de este repositorio. Construye la Fase 1 de la definición funcional (sección 11) con el
stack de la sección 0, aplicando el design system sin excepciones (sección 2: anti-patrones).
Porta y adapta desde el repositorio tujubilacionanticipada los scripts de la sección 9 de la
definición funcional. Crea src/content/config.ts con los silos de scripts/calendario.json.
Trabaja por bloques, con npm run verificar en verde al final de cada uno, y sube cada
bloque a main. Cuando necesites una credencial o una cuenta, para y dime exactamente qué
crear y dónde.
```

Claude Code te irá pidiendo lo de los pasos 4 a 8 cuando lo necesite.

**Probarla sin ninguna cuenta:** `npm install` y `npm run local` abren la web completa en
`http://localhost:4400`, con una empresa de ejemplo ya dada de alta y los correos simulados
en `/_correos`. `npm run recorrido` hace la compra y el curso enteros en un navegador.
Antes de cobrar, rellena el NIF y el domicilio en `TITULAR` (`src/consts.ts`).

## PASO 4 — Vercel (tú)
Importa el repo en Vercel y enlaza el dominio. Desde ese momento, cada push a `main` se publica
solo; antes pasa `npm run verificar` y, si falla, se queda la versión anterior. Variables de entorno en
Vercel → Settings → Environment Variables: la lista completa y comentada está en `.env.example`.
Hace falta el plan **Pro**: el plan gratuito no admite uso comercial ni las 15 funciones de `api/`.

## PASO 5 — Supabase (tú)
Proyecto nuevo en **región UE**. No hay que configurar SMTP: los enlaces de acceso los envía
la propia web con Resend. Las tablas, las
funciones y las políticas RLS están en `supabase/migrations/0001_inicial.sql`: ejecútalo
entero en el SQL Editor.

## PASO 6 — Stripe (tú)
1. Cuenta en modo test primero. Activa Stripe Tax o configura el IVA (21 %) y Invoicing.
2. Productos y precios con `lookup_key`: `equipo_anual` (190 €), `empresa_anual`
   (490 €), `grande_anual` (990 €), `sesion_directo` (450 €), `diagnostico` (750 €).
3. Webhook → `https://alfabetizacionenia.com/api/stripe-webhook` con
   `checkout.session.completed` y `checkout.session.async_payment_succeeded`; copia el secreto a `STRIPE_WEBHOOK_SECRET`.
4. Una **clave restringida de solo lectura** (Charges, Checkout Sessions, Invoices: read)
   para `STRIPE_SECRET_KEY_READONLY`, que usa `datos.yml`.
5. Al terminar las pruebas, repite en modo live.

## PASO 7 — Resend (tú)
Verifica el dominio (DKIM, SPF, MX en región eu-west-1) y añade DMARC en modo
observación: `_dmarc TXT "v=DMARC1; p=none; rua=mailto:hola@alfabetizacionenia.com"`.

## PASO 8 — GitHub: secrets y variables (tú)
**Secrets:** `RESEND_API_KEY`,
`ALERT_EMAIL`, `GSC_SERVICE_ACCOUNT_JSON`, `GSC_SITE_URL`,
`STRIPE_SECRET_KEY_READONLY`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`.
**Variables:** `MAIL_FROM` (`Alfabetización en IA <avisos@alfabetizacionenia.com>`), `SITE_URL` (`alfabetizacionenia.com`). Mientras `SITE_URL` no exista, los avisos y los volcados de datos no se ejecutan.

Search Console: crea la propiedad de dominio, una cuenta de servicio en Google Cloud con
la Search Console API activada, y añade su correo como usuario de **lectura** (igual que
en tujubilacionanticipada, `SETUP.md` paso 4).

## PASO 9 — LinkedIn + Supermetrics (tú)
1. Crea la página de empresa de LinkedIn de Alfabetización en IA (logo, descripción, web).
2. En Supermetrics conecta **LinkedIn Pages** con tu usuario administrador de la página.
3. En un chat con Claude: "lista mis cuentas de LinkedIn Pages en Supermetrics" →
   copia el ID de la página en `scripts/linkedin/config.json` → `account_id`.
4. Comprueba que tu plan de Supermetrics incluye publicación en redes sociales.

## PASO 10 — Routines (tú, en claude.ai/code → Routines)
Crea las tres con los textos de `docs/PROMPTS-ROUTINES.md`:

| Routine | Cuándo | Conectores |
|---|---|---|
| Publicación diaria — Alfabetización en IA | Diario 08:00 | Magnific (+ Ahrefs opcional) |
| Mejora continua — Alfabetización en IA | Diario 14:00 | Ahrefs, Supermetrics |
| LinkedIn semanal — Alfabetización en IA | Lunes 09:10 | Supermetrics, Magnific |

En las tres: repo `alfabetizacion-ia`, rama `main`, **permiso de push a `main`**, zona
Europe/Madrid. En el entorno de la routine, permite los hosts de descarga de Magnific si
el proxy los bloquea (en TJA hizo falta `pikaso.cdnpk.net`).

## PASO 11 — Lanzamiento
1. Fase 1 en producción con Stripe en live.
2. Ajusta las fechas de `scripts/calendario.json` si hace falta (`npm run calendario -- --desde AAAA-MM-DD`).
3. En `scripts/BACKLOG.json` pon `replanificacion_forzada.activa: true` con el foco
   "primeras ventas" (está escrito en el propio campo).
4. *Run now* en las tres routines y comprueba los tres correos.

## Correos que recibirás

| Asunto | Cuándo |
|---|---|
| ✅ alfabetizacionenia.com — Publicado | Cada día, artículo publicado (+ informe) |
| 🔧 alfabetizacionenia.com — Mejora continua | Cada día, informe del orquestador |
| 💼 alfabetizacionenia.com — LinkedIn | Cada lunes, **con el enlace para aprobar** las publicaciones |
| ❌ alfabetizacionenia.com — Fallo en el pipeline | Si algo se rompe |

Además, en `/admin` tendrás cada día los borradores del agente comercial para revisar
y enviar.
