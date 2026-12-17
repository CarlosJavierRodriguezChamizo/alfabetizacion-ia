# Design System — Alfabetización en IA (versión 2, 2026-12-11)

> Este documento manda sobre cualquier decisión visual o de tono. Los agentes `ux-ui` y
> `cro` lo aplican; `ux-ui`, en modo revisor, rechaza lo que lo contradiga. La versión 1
> («el cuaderno corregido») se descartó: gustaba, pero hablaba a un lector de revista y
> no a quien compra.

## 1. Para quién diseñamos

El gerente, la responsable de administración o quien lleva personal en una empresa de 5
a 100 personas: una gestoría, un taller, una clínica, una tienda. Entra desde el
ordenador de la oficina o desde el móvil, entre dos llamadas. No es técnico, desconfía
del humo y ya ha comprado antes algo parecido: **la formación en prevención de riesgos**.
Se forma a la plantilla, se guarda el registro en una carpeta y se enseña si alguien lo pide.

Al entrar, en diez segundos tiene que saber cuatro cosas: **qué es, qué se lleva, cuánto
cuesta y quién responde**. Si un cambio retrasa alguna de las cuatro, no se hace.

## 2. Idea central: la carpeta en regla

No vendemos inspiración, vendemos algo terminado y guardado. La web enseña los papeles
que el cliente va a tener —registro, política, certificado— dentro de una carpeta de
cartulina como las de su oficina. Tres sensaciones, por este orden: **se entiende, es
serio, está hecho**.

## 3. Persuasión: Cialdini, sin trampas

Los siete principios se usan con hechos comprobables. La columna de la derecha es motivo
de rechazo automático y no hay excepción por conversión.

| Principio | Cómo lo aplicamos | Prohibido |
|---|---|---|
| **Reciprocidad** | El diagnóstico da el resultado completo, gratis y sin correo. Los artículos resuelven la duda sin obligar a nada | Pedir el correo para ver un resultado que se prometió gratis |
| **Compromiso y coherencia** | La primera pregunta del diagnóstico está en la portada, es fácil y su respuesta se conserva. Barra de avance. El resultado repite lo que ha contestado y propone un solo paso | Casillas premarcadas, culpa («No, prefiero arriesgarme»), alargar el formulario a traición |
| **Prueba social** | `Testimonios`: opiniones reales, con nombre, cargo, empresa y permiso por escrito, en `src/data/testimonios.json`. Vacío = la sección no existe | Opiniones, logos o cifras de clientes inventadas, o «cientos de empresas» |
| **Autoridad** | Una persona con nombre y cargo reales (`Docente`). Cada afirmación legal enlaza a su fuente oficial y dice cuándo se consultó | Sellos que parezcan oficiales, «homologado», «certificación oficial» |
| **Simpatía** | Tuteo, oficios reales, y decir lo que **no** hace falta comprar. Un correo que contesta una persona | Fotos de stock, peloteo, humor a costa del cliente |
| **Escasez** | Solo límites reales: la garantía de 14 días o una fecha legal vigente, con su fuente | Contadores, «últimas plazas», descuentos que siempre terminan hoy, miedo a la multa |
| **Unidad** | «Gestoría, clínica, tienda, taller»: se ve su empresa, no «empresas líderes» | Hacerse pasar por un organismo, una asociación o un cliente |

Dos apoyos más, con la misma regla: **contraste** (el precio por empresa se acompaña de
lo que sale por persona con el plan lleno, calculado y dicho así) y **reducción del
riesgo** (garantía, factura y «no se renueva solo» antes de pedir el pago).

Orden de una página que vende: qué es y qué te llevas → riesgo fuera → qué dice la ley,
con fuente → primer paso pequeño → «esto es para una empresa como la mía» → cómo va →
quién responde → precio → dudas.

## 4. Anti-patrones (rechazo automático)

1. Degradados, fondos oscuros (salvo el pie), auroras, cristal esmerilado.
2. Rejilla de tarjetas con icono, título y dos líneas.
3. Portada sin producto a la vista, o con el precio escondido.
4. Iconos de robots, cerebros, rayos o chispas; emojis como iconos.
5. Fotos de stock, personas fotorrealistas generadas con IA, ilustraciones 3D o fuera de
   la receta de la sección 10.
6. Sombras fuera de `.documento`. Radios de más de 8 px.
7. Titulares ingeniosos que no dicen qué es. Cursivas decorativas, notas al margen y
   rótulos pequeños encima de cada titular.
8. Más de un botón relleno por bloque, o un segundo color de botón.
9. «Desbloquea», «potencia», «lleva tu negocio al siguiente nivel».
10. Todo lo prohibido en la tabla de la sección 3.

## 5. Color

| Token | Valor | Uso | Sobre blanco |
|---|---|---|---|
| `--blanco` | `#FFFFFF` | Fondo general, fichas, documentos | — |
| `--niebla` | `#F1F5FA` | Bandas alternas de sección | — |
| `--tinta` | `#14213A` | Texto | 16,1:1 |
| `--grafito` | `#4B5768` | Texto secundario | 7,3:1 |
| `--linea` | `#C5D0DD` | Separadores y bordes de ficha | decorativo |
| `--azul` | `#1B4F9C` | **Acción**: botones, enlaces, avance. Nada más | 7,9:1 |
| `--azul-noche` | `#12356B` | Botón al pasar por encima, pie | 12,0:1 |
| `--azul-claro` | `#DCE8F6` | Opción elegida, bloque del diagnóstico | — |
| `--carpeta` | `#F3DFA8` | La cartulina y sus pestañas. Nada más | — |
| `--subrayador` | `#FFE070` | Texto seleccionado; un subrayado por página como mucho | — |
| `--visto` | `#1C7349` | Hecho, incluido, correcto | 5,8:1 |
| `--alerta` | `#B42318` | Error y «así no» | 6,6:1 |

Si algo es azul, se puede pulsar o indica avance. El color nunca va solo: acompaña a un texto.

## 6. Tipografía

Una sola familia, **Atkinson Hyperlegible Next** (OFL, autoalojada), creada para que
leerla no cueste. Titulares en 800, subtítulos en 700, texto en 400. El cero de Atkinson
lleva barra y en un precio parece un código: lo sustituye `Cifras Planas`, el mismo
cero sin ella (en los PDF se mantiene el original). Cuerpo de 18 px, mínimo 16. Línea
máxima de 64 caracteres. Titulares cortos: dos líneas en escritorio, tres como mucho.

## 7. Firmas

1. **La carpeta** (`.carpeta`): cuerpo de cartulina con una pestaña rotulada. En la
   portada, justo debajo de la cabecera, guarda los documentos; en los planes, la pestaña dice el tamaño de la empresa.
2. **El documento** (`.documento`): hoja blanca con sombra corta. Siempre muestra algo
   que el cliente recibe de verdad, y si los datos son inventados lo dice.
3. **Así no / así sí** (`Correccion`): lado a lado, rojo y verde. Es también el formato
   principal del blog y de LinkedIn.

## 8. Retícula

Ancho máximo 1160 px, contenido alineado a la izquierda. Secciones a todo el ancho, en
blanco y niebla alternos, con 88 px de aire (56 en móvil). Las páginas de una sola tarea
(diagnóstico, aula, legales, artículos) usan una columna de 820 px.

## 9. Componentes (catálogo cerrado)

| Componente | Para qué |
|---|---|
| `Marca` | Logotipo: una A de cartel en tinta sobre mostaza, con un visto bermellón por travesaño, y el nombre. Única copia en `public/icono.svg`; los iconos salen de `scripts/iconos.mjs`. No se cambia de color ni se separa la A del visto |
| `Boton` / `.boton` | Alto mínimo 52 px. Relleno = la acción del bloque; contorno = la alternativa. Dice qué pasa al pulsar |
| `Carpeta` | Los documentos del cliente, en HTML, con datos de ejemplo |
| `Certificado`, `Sello` | Certificado de ejemplo. El sello solo aparece ahí |
| `TablaPlan` | Los tres planes lado a lado, con pestaña de tamaño. Sin insignia de «más vendido»: el tamaño decide |
| `Ilustracion` | Escena de la serie, en tres tamaños |
| `Captura` | Pantalla real de un asistente, con fecha. Se amplía al tocarla |
| `BarraAccion` | Botón fijo del móvil (§11) |
| `Docente` | Quién responde. Foto y teléfono salen solo si están en `TITULAR` (`src/consts.ts`) |
| `Testimonios` | Opiniones reales. Oculto mientras no las haya |
| `Correccion` | Así no / así sí |
| `ListaVisto`, `Visto` | Qué incluye, qué está hecho |
| `.ficha` | Bloque blanco con borde: formularios y comparaciones |
| `.opcion` | Respuesta de un formulario: un botón grande entero |
| `.tabla` | Datos en filas; en móvil, fichas con el nombre de la columna (`data-col`) |
| `Aviso` | Azul = información, rojo = atención, verde = hecho |
| `Faq` | Dudas reales, la más importante primero |
| `FichaArticulo`, `CTA` | Listado del blog y llamada al final del artículo |
| `Diagnostico` | Una pregunta por pantalla con barra de avance |

Un componente nuevo se propone en un informe y se añade aquí antes de usarse.

## 10. Imágenes

Tres tipos, y ninguno más:

- **Ilustraciones** (`Ilustracion`): carteles de tinta plana con grano, en mostaza, tinta,
  papel y un golpe de bermellón. Manos y objetos muy de cerca, haciendo una sola cosa.
  **Nunca caras ni personajes**, ni sonrisas, plantas o tazas: el propietario descartó esa
  línea por ñoña (11-12-2026). El bermellón y el mostaza son solo de las ilustraciones y del
  logotipo; en la interfaz el color de acción sigue siendo el azul. Se generan con Magnific y la receta
  de `scripts/ilustraciones.json`: mismo modelo, misma semilla, mismo texto de estilo y
  misma imagen de referencia. Cambian solo la escena y el fondo. Los originales se pasan por
  `scripts/comprimir-ilustraciones.mjs`. Sin texto, logos, escudos, robots ni cerebros. Se
  rechaza la que tenga manos mal resueltas, letras inventadas u otra paleta. Una
  ilustración nunca acompaña a un testimonio ni se presenta como cliente.
- **Capturas** (`Captura`): pantallas reales de ChatGPT, Copilot, Claude, Gemini u otros,
  con fecha. Sin cuenta a la vista, sin datos de nadie y con un texto al lado que diga qué
  mirar. No se simulan ni se retocan, solo se recortan. No se usan para explicar la ley:
  para eso está la fuente oficial. Se repiten cuando la interfaz cambie mucho.
- **Foto del docente**: real, cuadrada, con luz natural. Es la que más falta hace.

**Excepción del reto «¿Real o falso?» (`/reto`), decidida por el propietario el 17-12-2026.** Solo en
esa página: una cara fotorrealista hecha con IA, un vídeo con una persona generada y un audio con la
voz clonada del formador, porque son el contenido del juego. Se dice que son IA al responder y en la
página (art. 50). Las fotos reales de contraste son de Freepik. Ahí también se pide el correo para
ver el resultado (decisión del propietario, contra la regla de reciprocidad de la sección 3); el
diagnóstico sigue sin pedirlo. La barra fina de arriba que invita al reto (`.barra-reto`) se cierra
y no vuelve en 30 días.

Las portadas del blog usan la misma receta en 16:9 y salen al principio del artículo y en
el listado.

## 11. Movimiento

El movimiento **confirma** algo que el usuario ha hecho o **explica** algo que se lee. Nunca
decora. Duraciones y curva, en `tokens.css`: `--rapido` (120 ms, al toque), `--medio`
(240 ms, algo entra o se abre), `--lento` (480 ms, un trazo).

| Dónde | Qué pasa |
|---|---|
| Botón | Se hunde al pulsar. Mientras espera, gira un aro y el texto dice qué ocurre |
| Respuesta (`.opcion`) | Se hunde, el punto crece y, con el dedo o el ratón, el diagnóstico pasa solo a la siguiente |
| Diagnóstico | La pregunta entra por la derecha, o por la izquierda si vuelves. La barra crece |
| Visto | Se dibuja, uno detrás de otro |
| Así no / así sí | El tachado recorre la frase mala |
| Carpeta, plan, certificado | La hoja se archiva, la pestaña sube, el sello cae |
| Desplegables | Se abren con altura y la flecha gira. El temario llega plegado en el móvil |
| Captura | Al tocarla se amplía a pantalla completa |
| Aula | El avance crece desde donde estaba; al marcar un módulo sale «Módulo hecho» |
| Entre páginas | Fundido de 160 ms con la cabecera quieta |

Reglas:
- Solo se animan `transform`, `opacity`, trazos y fondos. Nada que desplace lo que se está leyendo.
- **Nada se esconde a la espera de animarse.** El contenido se ve sin JavaScript; la clase
  `en-vista` (la pone `Base.astro` en lo que lleva `data-anima`) solo añade el gesto, una vez.
- La primera pantalla no se mueve al cargar.
- Con `prefers-reduced-motion` no hay movimiento y todo funciona igual.
- Prohibido: bloques que aparecen flotando al bajar, contadores que suben, paralaje,
  fondos animados, bucles y carruseles.

### Móvil

- Las fichas con foto pasan a fila: miniatura a la izquierda y texto a la derecha.
- `BarraAccion`: botón fijo abajo en portada y curso cuando el primero ya no se ve. Se
  esconde en formularios, planes (`data-sin-barra`) y pie. Uno por página.
- El botón principal ocupa todo el ancho.

### Peso

Presupuesto por página en móvil: 100 KB de JavaScript sin comprimir en la web pública (el aula, 200), 45 KB
por imagen, LCP por debajo de 2 s y CLS de 0. Las ilustraciones van en AVIF a 480, 760 y
1120 px, con WebP de reserva.

## 12. Voz

- **Tuteo**, frases cortas, verbos concretos. Como quien lleva años explicando lo mismo
  en el mostrador: va al grano y no presume.
- Primero la respuesta, luego el porqué. Los botones hablan como el cliente: «Ver qué nos falta».
- «Obligatorio» solo cuando lo es, citando el artículo. El Reglamento se explica, no se
  usa para asustar.
- Palabras prohibidas: potenciar, desbloquear, revolucionar, disruptivo, sinergia,
  ecosistema (salvo literal), «el futuro ya está aquí», «sumérgete», «game changer».
- Nada de emojis en la web. En LinkedIn, como mucho uno y solo si aporta.

## 13. Accesibilidad

WCAG 2.2 AA como mínimo. Objetivos táctiles de 44 px o más. Foco siempre visible.
Formularios con `<label>` real y errores en texto. El curso se puede hacer entero con
teclado y lector de pantalla.
