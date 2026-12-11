# Instrucciones para Claude en este repositorio — Alfabetización en IA (alfabetizacionenia.com)

## Idioma
- Responde siempre en español al propietario, salvo que pida otro idioma.

## Qué es este proyecto
Alfabetización en IA vende a pymes españolas formación online en alfabetización en IA (art. 4 del Reglamento (UE) 2024/1689), por empresa y no por persona, con certificados verificables y un dossier de cumplimiento. Captación: SEO, LinkedIn (página de empresa) y partners (asesorías y gestorías).
El negocio se mide en euros. Embudo: tráfico (SEO, LinkedIn, partners) → diagnóstico gratuito → resultado con plan recomendado → checkout de Stripe → pago → alta del equipo → certificados → renovación y extras.

## Documentos que mandan (léelos antes de tocar nada de su ámbito)
- `docs/MODELO-NEGOCIO.md` — qué se vende, a quién, a qué precio y cómo se cobra.
- `docs/DEFINICION-FUNCIONAL.md` — páginas, componentes, funciones y datos.
- `docs/DESIGN-SYSTEM.md` + `src/styles/tokens.css` — identidad visual y voz. Nada de
  estética genérica de plantilla o de IA: hay una lista de anti-patrones prohibidos.
- `scripts/ESTRATEGIA.md` — prioridades vigentes (las escribe el `estratega-ceo`).

## Repositorio y despliegue
- Repositorio: `CarlosJavierRodriguezChamizo/alfabetizacion-ia` (público por decisión
  del propietario, 11-12-2026: todo lo que se sube lo puede leer cualquiera). Vercel publica
  cada push a `main`.

## Ramas
- Todo el trabajo se sube SIEMPRE a `main`. Cada rama temporal se borra (local y
  `origin`) en cuanto está fusionada. Excepción: `claude/auto-publish` y
  `claude/auto-mejora`, ramas de último recurso de las routines.

## Reglas permanentes
- Antes de cada push: `npm run verificar`. Si falla, no se sube.
- Ningún secreto en el repositorio. Ningún dato personal de clientes o leads en el
  repositorio, en logs ni en informes: solo cifras agregadas.
- Pagos solo con Stripe Checkout; el estado de un pedido solo lo cambia el webhook.
- Ningún agente envía correos ni mensajes a clientes, leads o partners: prepara
  borradores para el propietario. Los correos transaccionales del propio sistema
  (recibos, entregables, accesos, leads comprados por un partner) sí son automáticos.
- Contenido generado con IA: se etiqueta (art. 50 del Reglamento (UE) 2024/1689); ver
  `docs/DEFINICION-FUNCIONAL.md`, sección "Transparencia".
- Las routines y los agentes están en `ROUTINE_*.md` y `.claude/agents/`. Su contrato
  de propiedad de archivos está en `ROUTINE_MEJORA_CONTINUA.md` (Paso 3): respétalo
  también en sesiones manuales.
