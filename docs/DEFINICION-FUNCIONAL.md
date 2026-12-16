# Definición funcional — Alfabetización en IA (web + aula + automatizaciones)

Documento para **Claude Code**. Describe qué hay que construir, no cómo pintarlo (eso
está en `docs/DESIGN-SYSTEM.md`) ni por qué (eso está en `docs/MODELO-NEGOCIO.md`).
Constrúyelo por fases. Cada fase termina con `npm run verificar` en verde y un deploy.

---

## 0. Stack y principios

| Pieza | Elección | Motivo |
|---|---|---|
| Framework | **Astro 5** + TypeScript estricto | Igual que tujubilacionanticipada: estático por defecto, SEO limpio |
| Islas interactivas | React servido con Preact, que pesa la décima parte (solo diagnóstico, aula y panel) | El resto es HTML estático |
| Estilos | Tailwind 3 mapeado a `src/styles/tokens.css` | El design system es la única fuente |
| Contenido | MDX en colecciones tipadas con Zod (`blog`, `curso`) | El curso se versiona como el blog |
| Funciones | Vercel Functions en `api/` (Node 20) | Mismo pipeline de deploy que TJA |
| Base de datos y auth | **Supabase** (Postgres + Auth por enlace mágico + RLS) | Hay usuarios con login (empresas y alumnos) |
| Pagos | **Stripe** Checkout + Customer Portal + webhooks | Cobro sin tocar tarjetas |
| Correo | **Resend** (dominio verificado, región UE) | Transaccional y avisos |
| PDF | `pdf-lib` en función serverless | Certificados y dossier |
| Analítica | Vercel Web Analytics (sin cookies) + tabla `eventos` propia + Google Analytics 4 por Tag Manager, solo si el visitante acepta (`components/Cookies.astro`, Consent Mode v2) | El embudo se mide entero sin cookies; Google añade detalle de quien acepta |

Principios: estático salvo lo imprescindible; ningún dato personal en el repositorio;
toda cifra normativa con fuente oficial enlazada; accesible AA; LCP < 2 s en 4G.

## 1. Mapa del sitio y tarea principal de cada página

Cada página marca su tarea principal con `data-tarea-principal` (lo revisa
`scripts/revisar-ux.mjs`).

| Ruta | Tarea principal | Notas |
|---|---|---|
| `/` | Empezar el diagnóstico gratuito (2 min) | Debajo: qué pide y qué no pide la ley, primera pregunta del diagnóstico, sectores, pasos, quién responde, planes, FAQ |
| `/diagnostico` | Completar el diagnóstico | Isla interactiva, una pregunta por pantalla en móvil. Resultado: nivel de riesgo, qué le falta, plan recomendado y botón de compra. Pide email solo al final y es opcional (para recibir el informe en PDF) |
| `/curso` | Comprar el plan adecuado | Temario por módulos y por rol, duración, qué incluye el dossier, certificado de ejemplo, FAQ, garantía |
| `/precios` | Comprar | `TablaPlan` con los 3 planes + extras. Precio sin IVA y con IVA |
| `/afiliados` | Solicitar el alta como afiliado | Programa, condiciones y formulario |
| `/afiliados/panel` | Ver ventas y comisiones | Solo el afiliado activo; entra con enlace mágico |
| `/aula/afiliados` | Aprobar, pagar y dar de baja afiliados | Solo el propietario (rol `owner`) |
| `/sesion-en-directo` | Reservar sesión | Extra de pago; reserva tras pago (enlace a agenda) |
| `/implantacion` | Pedir diagnóstico de implantación | Servicio de consultoría; formulario cualificador |
| `/blog`, `/blog/[slug]` | Leer y pasar al diagnóstico | Listado con título, resumen y tiempo de lectura, sin miniaturas |
| `/recursos/politica-de-uso-de-ia` | Descargar la plantilla | Imán de leads: email → plantilla .docx/.pdf por correo |
| `/certificado/[codigo]` | Verificar un certificado | Público, `noindex`. Muestra nombre, empresa, fecha, horas y contenidos |
| `/aula` | Entrar (enlace mágico) | Área privada, `noindex` |
| `/aula/empresa` | Invitar al equipo / descargar dossier | Solo rol `admin_empresa` |
| `/aula/curso/[modulo]` | Hacer el módulo | Progreso guardado |
| `/aula/biblioteca` | Copiar una petición | Por puesto, con sus huecos y qué comprobar |
| `/aula/evaluacion` | Aprobar el test | 10 preguntas aleatorias, 70 % para aprobar, intentos ilimitados con preguntas distintas |
| `/admin` | Revisar borradores y cifras | Solo el propietario (rol `owner`). Borradores de correo del agente comercial, leads, partners, ventas |
| `/sobre`, `/transparencia-ia`, `/aviso-legal`, `/privacidad`, `/cookies`, `/condiciones` | — | Legales completos, con titular real |

## 2. Flujos

### 2.1 Compra (empresa)
1. `/precios` o resultado del diagnóstico → botón del plan → `POST /api/checkout`
   con `plan` (y `cupon` de afiliado si llegó por un enlace con `?cupon=`; se guarda en
   el almacenamiento local 60 días). Si el código existe en Stripe, se aplica solo.
2. `api/checkout` crea una Stripe Checkout Session (`mode: payment` para el pago anual;
   se deja preparada la variante `subscription` tras un flag en `src/consts.ts`),
   pide NIF/CIF y razón social (`tax_id_collection`), dirección de facturación y
   acepta códigos promocionales. `metadata`: plan, ref, origen.
3. Stripe redirige a `/gracias?session_id=…` (solo muestra "estamos preparando tu
   acceso", no activa nada).
4. `api/stripe-webhook` (`checkout.session.completed`, verificado e idempotente):
   crea `empresa`, `licencia` (plazas según plan, vigencia 12 meses), usuario
   `admin_empresa` con el email del comprador, registra `pedido` y, si hay `ref`,
   `referido` para el partner. Envía con Resend el correo de bienvenida con enlace
   mágico al aula.
5. Factura: la emite Stripe (Invoicing activado) con IVA español. Si el propietario
   factura con Odoo, `api/stripe-webhook` deja además el pedido listo para exportar
   (`scripts/negocio.mjs facturas --mes AAAA-MM` → CSV para Odoo).

### 2.2 Alta del equipo
1. El admin entra en `/aula/empresa`, rellena el **onboarding de cumplimiento** (sector,
   herramientas de IA que usan, para qué, si tratan datos personales con ellas, quién
   es el responsable) — alimenta el dossier.
2. Invita por email (uno a uno o pegando una lista) hasta el número de plazas. Cada
   invitación es un enlace mágico. Elige el **itinerario por rol** de cada persona.
3. Ve el progreso por persona y puede reenviar invitaciones.

### 2.3 Alumno
Módulos en orden. Cada uno tiene tres partes: **Mira** (3-4 vídeos cortos: idea,
demostración, error típico y un caso del puesto), **Lee** (el texto, para consultar) y
**Practica** (2 prácticas por pasos que se guardan solas; la solución comentada llega al
enviarlas). El módulo se termina con las prácticas enviadas. Los ocho módulos siguen este
molde; solo el 2 cambia según el puesto. Su empresa ve el avance, nunca lo que escribe. `/aula/biblioteca`:
peticiones listas para copiar, por puesto. Progreso guardado por módulo. Al terminar, evaluación. Aprobado → certificado.

### 2.4 Certificado
`api/certificado` genera el PDF (A4 apaisado, diseño `Certificado`) con nombre,
empresa, fecha, horas, contenidos y código único verificable en
`/certificado/[codigo]`. Texto obligatorio: "Formación en alfabetización en IA
conforme al artículo 4 del Reglamento (UE) 2024/1689. Acreditación emitida por
Alfabetización en IA; no es una certificación oficial." **Nunca** se presenta como título oficial.

### 2.5 Dossier de cumplimiento (lo que la pyme guarda por si se lo piden)
`api/dossier` genera un PDF con: (1) registro de formación (persona, rol, fechas,
horas, contenidos, resultado), (2) política de uso de IA de la empresa rellenada con el
onboarding, (3) inventario de herramientas de IA declaradas, (4) fecha de revisión
anual. Se regenera cuando cambia algo.

**Kit de gerencia** (`api/dossier?pieza=kit`, misma función): PDF de cuatro páginas con los datos de la
empresa: guion para presentar el curso en 10 minutos, plan de 30 días, cartel con las ocho normas y la lista
de herramientas aprobadas, y hoja para aprobar herramientas nuevas. Sale aunque falten los datos del dossier.

### 2.6 Diagnóstico gratuito (lead)
8-10 preguntas (tamaño, sector, herramientas de IA en uso, datos personales, formación
previa, si hay política escrita). Resultado inmediato en pantalla, sin email. Email
opcional para recibir el informe en PDF y la plantilla de política. Guarda `lead`
(con consentimiento explícito y separado para comunicaciones comerciales).

### 2.7 Afiliados (decisión del propietario, 16-12-2026)
Solicitud en `/afiliados` (propone su código) → `partners` pendiente y aviso al propietario →
el propietario lo aprueba en `/aula/afiliados` (puede cambiar el código) → se crea en Stripe un
código promocional del cupón `afiliados-10` (10 %, solo el primer pago, solo los tres planes) y
el afiliado recibe por correo su código, su enlace `/?cupon=CODIGO` y el acceso a `/afiliados/panel`.
El webhook atribuye la venta por `metadata.ref` (enlace) o por el código tecleado en la pasarela, y
crea un `referido` con el 10 % de lo pagado sin IVA. Renovaciones: sin descuento ni comisión.
Comisión pendiente 14 días (garantía); una devolución completa (`charge.refunded`) la anula;
después queda «a pagar». Pago mensual por transferencia contra factura del afiliado; el
propietario la marca pagada. La baja desactiva el código; lo ganado se sigue debiendo.

### 2.8 Renovación (suscripción anual, decidido por el propietario el 16-12-2026)
Los planes se cobran con una suscripción anual de Stripe (`COBRO_SUSCRIPCION = true`, precios recurrentes).
- Primera compra: `checkout.session.completed` da de alta pedido, licencia y empresa, y guarda la suscripción.
- Cada año: `invoice.paid` con `billing_reason = subscription_cycle` crea un pedido `origen = renovacion` y alarga
  la licencia 12 meses, empalmando con la vigente (`renovar_suscripcion`). Sin comisión de partner. Correo de
  confirmación al cliente.
- Cancelar: desde «Facturas, tarjeta o cancelar» del panel (portal de Stripe). `customer.subscription.updated` y
  `.deleted` marcan `empresas.renovacion`; el acceso dura hasta el final del año pagado.
- Cobro fallido: `invoice.payment_failed` avisa al propietario; Stripe reintenta y avisa al cliente.
- Aviso antes de cada renovación: lo envía Stripe (ajuste en Stripe → Facturación → Suscripciones y correos).

## 3. Funciones (`api/`)

| Endpoint | Método | Qué hace |
|---|---|---|
| `checkout` | POST | Crea la Checkout Session (plan, extras, ref) |
| `stripe-webhook` | POST | Alta de empresa/licencia/pedido/referido; idempotente |
| `portal` | POST | Enlace al Customer Portal de Stripe (facturas) |
| `diagnostico` | POST | Guarda respuestas, calcula resultado, crea lead si hay email |
| `recurso` | POST | Imán de leads: guarda lead y envía la plantilla |
| `invitar` | POST | Invitaciones del admin (respeta plazas) |
| `progreso` | POST | Guarda progreso de módulo |
| `evaluacion` | POST | Corrige el test en servidor (las respuestas nunca viajan al cliente) |
| `certificado` | GET | PDF del certificado (alumno dueño o admin de su empresa) |
| `dossier` | GET | PDF del dossier (admin de la empresa) |
| `afiliados` | GET/POST | Solicitud, enlace de acceso y panel del afiliado |
| `admin-afiliados` | GET/POST | Solo propietario: listar, aprobar, rechazar, pagar, dar de baja |
| `contacto` | POST | Formulario de implantación (cualificador) |
| `acceso` | POST | Enlace de acceso para quien ya tiene plaza (misma respuesta si no la tiene) |
| `perfil` | GET/POST | Datos del aula de la persona; guarda su nombre |
| `modulo` | GET | Texto, prácticas y vídeos de un módulo, solo con licencia activa. Los vídeos van con enlace firmado que caduca a las 4 horas |
| `practica` | POST | Guarda o envía una práctica; solo al enviarla devuelve la solución |
| `biblioteca` | GET | Peticiones por puesto, con licencia activa |
| `empresa` | GET/POST | Panel del equipo y datos para el dossier |
| `evento` | POST | Paso del embudo, anónimo |
| `negocio` | GET | Cifras agregadas para el `analista` (token de solo lectura, sin datos personales) |

Todas: validación de entrada con Zod, honeypot en formularios públicos, límite de
envíos por IP (Upstash Redis o tabla en Supabase), errores genéricos al cliente.

## 4. Modelo de datos (Supabase, RLS activado en todas las tablas)

```
empresas(id, razon_social, cif, sector, plantilla_rango, onboarding jsonb, creada)
usuarios(id = auth.uid, email, nombre, empresa_id, rol: owner|admin_empresa|alumno, itinerario)
licencias(id, empresa_id, plan, plazas, inicio, fin, pedido_id)
pedidos(id, stripe_session_id unique, stripe_event_id unique, empresa_id, plan, importe_cent, iva_cent, ref_partner, creado)
progreso(usuario_id, modulo_slug, completado_en)
practicas(usuario_id, modulo_slug, practica_id, respuestas jsonb, guardada, enviada) -- la empresa no la lee; se borra 90 días después del fin de la licencia
evaluaciones(id, usuario_id, nota, aprobado, fecha, preguntas jsonb)
certificados(codigo unique, usuario_id, empresa_id, fecha, horas, version_curso)
leads(id, email, origen, diagnostico jsonb, consentimiento_comercial bool, estado, creado)
partners(id, nombre, email, codigo unique, estado, comision_pct)
referidos(id, partner_id, pedido_id, comision_cent, liquidado bool)
borradores(id, tipo, destinatario_ref, asunto, cuerpo, estado: pendiente|enviado|descartado, creado) -- los escribe el agente comercial
eventos(id, nombre, ruta, sesion_anon, props jsonb, creado) -- sin datos personales
```

RLS: un alumno solo ve lo suyo; un admin ve lo de su empresa; `owner` ve todo;
`leads`, `partners`, `borradores` solo `owner` y `service_role`.

## 5. Contenido

- `src/content/blog/*.mdx` — esquema Zod con `title`, `seoTitle` (≤60),
  `description`, `pubDate`, `updatedDate`, `silo`, `keyword`, `heroImage`,
  `heroImageAlt`, `fuentes[]` (URL oficiales), `revisadoPor`. Lo escribe la routine de
  publicación según `scripts/PROMPT_REDACTOR.md`.
- `src/content/curso/<itinerario>/<NN-slug>.mdx` — módulos con `titulo`, `duracion_min`,
  `objetivos[]`, `fuentes[]`, `version`. Dueño: subagente `instructor`.
- `src/content/curso/_practicas/<NN-slug>.json` (prácticas por itinerario), `_videos.json` +
  `_videos/*.vtt` (qué vídeos lleva cada módulo y sus subtítulos) y `_biblioteca.json`
  (cada petición lleva qué comprobar y la fecha en que se probó). `generar.mjs` falla si
  vídeos + lectura + prácticas se apartan más de 2 minutos de `duracion_min`.
- Los `.mp4` no van en el repositorio: se suben al almacén privado `curso` de Supabase.
  Se graban con `scripts/videos/grabar.mjs`; las respuestas del asistente que salen son reales.
- Temario base (8 módulos, ~4 h): 1) Qué es la IA y cómo funciona la generativa;
  2) Para qué sirve en tu puesto (casos por rol); 3) Errores, alucinaciones y cómo
  verificar; 4) Datos personales y confidencialidad; 5) Propiedad intelectual y
  autoría; 6) El Reglamento de IA en 10 minutos (lo que afecta a una pyme); 7) La
  política de uso de IA de tu empresa; 8) Buenas prácticas y seguridad (fraude del CEO,
  deepfakes, prompts con datos).
- Itinerarios: General, Dirección, Comercial y marketing, Administración y RRHH,
  Atención al cliente. Comparten 1, 3, 4, 6 y 8; cambian 2, 5 y 7.

## 6. SEO, datos estructurados y respuestas de IA

- JSON-LD enlazado por `@id`: `Organization`, `WebSite`, `Course` (+ `CourseInstance`,
  `offers` con precio real), `Product`/`Offer` en `/precios`, `BlogPosting`,
  `FAQPage` (solo con FAQs visibles), `BreadcrumbList`.
- `public/llms.txt` con qué es Alfabetización en IA, qué ofrece y enlaces a las guías clave.
- Palabra principal de cada página: `/` «formación en IA para empresas», `/curso` «curso de IA
  para empresas», `/precios` «precio del curso». Va en el título, el H1 y la descripción.
- `/sitemap.xml` sale de `src/data/paginas.ts` y del blog, con fechas e imágenes; `verificar`
  falla si una página indexable no está. `/rss.xml` para el blog. El blog vacío lleva `noindex`.
- Canonical, `noindex` en los dominios `*.vercel.app` y en `/aula`, `/admin`, `/certificado/*`, `/gracias`.
- Títulos ≤ 60 caracteres (lo comprueba `scripts/verificar-titulos.mjs`).

## 7. Transparencia y legal

- Contenido del blog generado con IA y revisado: etiqueta visible en cada artículo,
  página `/transparencia-ia` y metadatos (art. 50 del Reglamento (UE) 2024/1689). Una
  marca que enseña a usar IA con criterio tiene que dar ejemplo.
- RGPD: base legal por tratamiento en `/privacidad`; consentimiento comercial separado;
  encargados (Supabase, Stripe, Resend, Vercel) con región UE donde sea posible.
- Condiciones de venta B2B: licencia anual, plazas, desistimiento (no aplica a B2B,
  pero se ofrece garantía de 14 días si no se ha completado ningún módulo).

## 8. Eventos de analítica (tabla `eventos` + Vercel Analytics)

`diagnostico_inicio`, `diagnostico_fin`, `lead_creado`, `precios_vista`,
`checkout_inicio`, `pago_ok` (desde el webhook), `invitacion_enviada`,
`modulo_completado`, `certificado_emitido`, `partner_alta`, `recurso_descarga`.

## 9. Scripts que necesitan las routines (`scripts/*.mjs`)

Portar de `tujubilacionanticipada` y adaptar cuando exista:
`validate-frontmatter.mjs`, `verificar-titulos.mjs`, `verificar-vercel-json.mjs`,
`comprimir-portadas.mjs`, `comprimir-ilustraciones.mjs`, `indexnow.mjs`, `volcar-gsc.mjs`, `actualizar-fuentes.mjs`,
`revisar-ux.mjs` (Playwright: capturas 390/1280 px y comprobación de
`data-tarea-principal` en la primera pantalla). Nuevos:

- `negocio.mjs` — subcomandos `resumen` y `embudo` (lee `scripts/datos/negocio.json`),
  `volcar` (en GitHub Actions: consulta Stripe y Supabase y escribe **solo cifras
  agregadas** en `scripts/datos/negocio.json`), `facturas --mes`.
- `comercial.mjs` — herramienta del agente `comercial`: `ping`, `pendientes`,
  `borrador`, `programar`. Escribe solo en Supabase (tabla `borradores`), nunca en el
  repositorio. Usa una clave con permisos limitados a esas tablas.
- `npm run verificar` = generar + validate-frontmatter + verificar-vercel-json + build +
  verificar-titulos.

## 10. Variables de entorno (Vercel y GitHub)

`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_SECRET_KEY_READONLY` (clave
restringida de solo lectura para `datos.yml`), `SUPABASE_URL`, `PUBLIC_SUPABASE_URL`,
`PUBLIC_SUPABASE_ANON_KEY`, `SAL_INTERNA`, `STRIPE_TAX_RATE_ID` (opcional),
`SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `MAIL_FROM`, `ALERT_EMAIL`,
`NEGOCIO_READ_TOKEN`, `VERCEL_*`,
`GSC_SERVICE_ACCOUNT_JSON`, `GSC_SITE_URL`.

## 11. Fases

**Fase 1 — Vender (MVP, objetivo: primera venta).** Home, diagnóstico, curso, precios,
checkout + webhook, aula mínima (módulos, progreso, evaluación, certificado),
verificación de certificado, legales, blog con la routine funcionando.
**Fase 2 — Escalar.** Panel de empresa completo, dossier PDF, partners con
atribución, `/admin`, imán de leads, LinkedIn.
**Fase 3 — Crecer ticket.** Sesión en directo, implantación, renovación, FUNDAE con
entidad organizadora.

## 12. Criterios de aceptación de la Fase 1

- Un pago de prueba (modo test de Stripe) crea empresa, licencia y admin, y llega el
  correo con el enlace mágico.
- Un alumno invitado completa un módulo, aprueba el test y descarga su certificado; el
  código se verifica en `/certificado/[codigo]`.
- Repetir el mismo evento del webhook no duplica nada.
- `npm run verificar` en verde; `revisar-ux.mjs` sin FALLO en `/`, `/diagnostico`,
  `/curso`, `/precios`; Lighthouse ≥ 95 en rendimiento y accesibilidad en móvil.
