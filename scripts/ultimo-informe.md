# Último informe — publicación diaria (2026-12-23)

- Artículo: ninguno · Portada: n/a
- Actualización: ninguna (cola de actualizaciones vacía)
- Intentos de verificación: 0/3 · Bloqueados por fuente: #3, #6, #7, #9, #10, #12
- Resultado: BLOQUEADOS POR FUENTE (no se publica nada hoy)

## Incidencia — fuente inaccesible
- #3 (FUNDAE), #6 y #7 (INCIBE), #10 (AEPD): sin extracto en `scripts/fuentes/` y el proxy de la sesión devuelve 403 para fundae.es, incibe.es y aepd.es. Segundo día seguido.
- #9 (gemini-vs-chatgpt) y #12 (claude-vs-chatgpt): la nota editorial exige probar ambas herramientas con el mismo documento y, en #9, captura real con fecha. help.openai.com y openai.com devuelven 403, así que no se puede contrastar ChatGPT con documentación oficial; support.claude.com sí responde.
- Pendientes sin marcar. Desbloqueo: permitir fundae.es, incibe.es, aepd.es, openai.com y help.openai.com en la red de la routine, o añadir extractos en `scripts/fuentes/manifiesto.json`.
- La cola de actualizaciones está vacía: el editor debe reponerla.
