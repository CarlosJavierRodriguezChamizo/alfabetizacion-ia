# Último informe — publicación diaria (2026-12-20)

- Artículo: #8 — IA para restaurantes: cartas, reseñas y turnos · Portada: Magnific (receta de ilustraciones.json, fondo papel, escena «comanda en el pincho»)
- Actualización: ninguna (cola de actualizaciones vacía)
- Intentos de verificación: 1/3 · Bloqueados por fuente: #3, #6, #7
- Resultado: PUBLICADO (#8); #3, #6 y #7 BLOQUEADOS POR FUENTE

## Incidencia — fuente inaccesible
- #3 (formacion-ia-fundae, 2026-12-14): sin extracto de fundae.es en `scripts/fuentes/`; WebFetch a www.fundae.es no resuelve desde la sesión (dominio fuera de la red permitida).
- #6 (vishing, 2026-12-17) y #7 (smishing, 2026-12-18): sin extracto de incibe.es; WebFetch a www.incibe.es no resuelve. Hace falta permitir fundae.es e incibe.es en la red de la routine, o añadir sus URL exactas a `scripts/fuentes/manifiesto.json` para que el workflow las descargue.
- Se dejan pendientes sin marcar.

## Notas
- #8 se apoya solo en la FAQ de la Comisión (art. 4) y en el anexo III del Reglamento (BOE). No se citan cifras ni normativa de alérgenos: se dice que lo comprueba una persona.
- Cola de contenido con retraso: #3, #6, #7 con fecha ≤ hoy; #9 (hoy) pendiente.
