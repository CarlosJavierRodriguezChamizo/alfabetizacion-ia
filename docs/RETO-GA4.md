# Reto «¿Real o falso?»: medición en GA4

El reto (`/reto`, resultado en `/reto/resultado`) apunta eventos en `dataLayer` con
`src/lib/cliente/ga.ts`. Tag Manager (`GTM-PHSL83LX`) solo se carga si el visitante acepta la
analítica; sin permiso, Google no recibe nada. Ningún evento lleva el correo ni datos personales.

Además, sin cookies y para todos, `/api/evento` cuenta `reto_inicio`, `reto_fin` y
`reto_resultado` (`node scripts/negocio.mjs embudo`), y cada correo se guarda como lead con
origen `reto`.

## Eventos

| Evento | Cuándo | Parámetros |
|---|---|---|
| `reto_barra_clic` | Pulsa «Haz el reto» en la barra de arriba | — |
| `reto_barra_cerrar` | Cierra la barra (no vuelve en 30 días) | — |
| `reto_inicio` | Pulsa «Empezar el reto» | — |
| `reto_respuesta` | Responde un caso (10 por partida) | `reto_paso` (1-10), `reto_caso` (id), `reto_acierto` (`si`/`no`) |
| `reto_reproducir` | Da al play del audio o del vídeo | `reto_caso` |
| `reto_salir` | Cierra la pantalla completa del reto antes de acabar (puede seguir luego) | `reto_paso` |
| `reto_correo_vista` | Llega al formulario del correo | `reto_puntos` |
| `reto_lead` | Envía el correo correctamente | `reto_puntos`, `reto_nivel` |
| `reto_resultado` | Ve la página de resultado | `reto_puntos`, `reto_nivel` |
| `reto_compra_clic` | Pulsa «Comprar el Plan Equipo» | `reto_puntos` |
| `reto_ver_curso` | Pulsa «Ver el curso antes» | — |
| `reto_compartir` | Pulsa un botón de «Reta a tu equipo» | `reto_red` (`linkedin`/`whatsapp`/`facebook`/`correo`), `reto_puntos` |

La compra se ve en Stripe con `origen = reto` en los metadatos.

## Compartir (member get member)

Cada botón comparte `/reto/r/<aciertos>` (el mismo reto, con «Alguien te reta: ha acertado N de 10»
arriba y la tarjeta `public/reto/compartir/resultado-<n>.jpg` para la vista previa; fuera de Google)
con estas UTM: `utm_source` = `linkedin`, `whatsapp`, `facebook` o `correo`;
`utm_medium=compartir`; `utm_campaign=reto_compartir`; `utm_content` = `web` (página de
resultado) o `correo` (los mismos botones en el correo del resultado). En GA4, las visitas, retos, leads y compras
que trae cada red salen filtrando la campaña `reto_compartir`. No se guarda quién comparte: no hay
datos personales en el enlace.

## Configuración en Tag Manager (una vez, la hace el propietario)

1. **Variables** → Nueva → «Variable de capa de datos» para cada una: `reto_paso`, `reto_caso`,
   `reto_acierto`, `reto_puntos`, `reto_nivel`, `reto_red`.
2. **Activadores** → Nuevo → «Evento personalizado», nombre del evento `^reto_`, marcar «Usar
   coincidencia de expresiones regulares».
3. **Etiquetas** → Nueva → «Google Analytics: evento GA4», con el ID de medición de la etiqueta
   de configuración que ya existe. Nombre del evento: `{{Event}}`. Parámetros: los seis de arriba,
   cada uno con su variable. Activador: el del paso 2.
4. Probar con «Vista previa», hacer el reto entero y publicar el contenedor.
5. En GA4 → Administrar → Definiciones personalizadas: crear las seis como dimensiones de
   evento (`reto_puntos` también puede ir como métrica). Marcar `reto_lead` como evento clave.

## Embudo en GA4

Explorar → Exploración de embudo, pasos en este orden:
`reto_inicio` → `reto_respuesta` con `reto_paso = 1` → … `reto_paso = 10` → `reto_correo_vista`
→ `reto_lead` → `reto_resultado` → `reto_compra_clic` → `purchase` (o `checkout_inicio`).
Desglose por `reto_caso` en `reto_respuesta` con `reto_acierto` para ver qué casos fallan más.
