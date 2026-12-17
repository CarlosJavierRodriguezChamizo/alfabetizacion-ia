/** Curso «Copilot con los datos de tu empresa», módulo 3. Hojas explicativas: Investigador y Analista solo aparecen
 *  con la licencia de pago y la cuenta del curso no la tiene, así que no hay capturas. Ejemplo inventado. */
import { t, inicio, fin } from '../guion.mjs';
const nota = 'Ejemplo inventado';
export default {
  cuando: { nota, portada: ['Investigador y Analista', 'Módulo 3 · Vídeo 1 de 2'], despedida: ['Lo grande, a los agentes. Lo pequeño, al chat', 'Siguiente vídeo: revisar un informe largo.'], tramos: [
    t('El chat de Copilot contesta en segundos. Pero hay preguntas que piden leer mucho o hacer cuentas con una hoja grande.', inicio),
    t('Para eso, la licencia de pago incluye dos agentes hechos por Microsoft: el Investigador y el Analista. Con Copilot Chat sin licencia, no aparecen.', ['', 'tabla', 'Dos agentes de la licencia de pago', ['', 'Investigador', 'Analista'], [['Para qué', 'Leer mucho: correos, documentos, reuniones y la web', 'Datos: hojas de cálculo y tablas'], ['Qué entrega', 'Un informe con apartados y referencias', 'Tablas, gráficos y las cuentas hechas'], ['Cuánto tarda', 'Varios minutos', 'Varios minutos']], 'Solo con Microsoft 365 Copilot', 20]),
    t('El Investigador lee correos, documentos, reuniones y la web, y entrega un informe con referencias.', ['', 'fila', 0], ['y entrega un informe', 'fila', 1]),
    t('El Analista trabaja con hojas de cálculo: hace las cuentas y te enseña tablas y gráficos. Los dos tardan varios minutos.', ['', 'fila', 1], ['Los dos tardan', 'fila', 2]),
    t('Antes de empezar, el Investigador suele hacerte preguntas para aclarar lo que quieres. Contéstalas: es la mitad del resultado.', ['', 'lista', 'Antes de que empiece', [['Te pregunta', 'qué quieres exactamente'], ['Contéstale', 'con detalle: es la mitad del resultado']]], ['', 'paso', 0], ['Contéstalas', 'paso', 1]),
    t('Su uso tiene un límite al mes por persona. Así que conviene guardarlos para lo que de verdad lo necesita.', ['', 'pie', 'Hay un límite de uso al mes por persona.']),
    t('Sí compensan para preparar una reunión importante, para resumir un año de trato con un proveedor, o para buscar tendencias en una hoja de miles de filas.', ['', 'lista', '¿Investigador, Analista o chat?', [['Sí:', 'preparar una reunión importante'], ['Sí:', 'un año de trato con un proveedor'], ['Sí:', 'tendencias en miles de filas'], ['No:', 'un correo, una fórmula, un resumen']]], ['Sí compensan', 'paso', 0], ['para resumir', 'paso', 1], ['o para buscar', 'paso', 2]),
    t('No compensan para un correo, una fórmula o el resumen de un documento. Para eso, el chat va más rápido y no gasta el límite.', ['', 'paso', 3]),
    t('Y la petición, como siempre, concreta. No: investiga sobre nuestro proveedor de embalaje.', ['', 'docu', 'La petición', 'Investiga sobre nuestro proveedor de embalaje.', 'Ejemplo inventado', 'no']),
    t('Sí: un informe de una página sobre el proveedor en 2026, con pedidos, incidencias y la tarifa nueva. Separando lo de nuestros archivos de lo de internet, y citando cada dato.', ['', 'docu', 'La petición', 'Prepárame un informe de una página sobre nuestra relación con el proveedor de embalaje en 2026: pedidos, incidencias que salgan en correos y reuniones, y lo que cambió con la tarifa nueva. Separa lo que sale de nuestros archivos de lo que sale de internet. Cita cada dato.', 'Ejemplo inventado', 'si'], ['Separando lo de', 'marca', 'Separa lo que sale de nuestros archivos de lo que sale de internet.'], ['y citando cada dato', 'marca', 'Cita cada dato.']),
    t('En el siguiente vídeo, cómo revisar el informe que te entrega.', fin),
  ] },
  revisar: { nota, portada: ['Revisar un informe largo', 'Módulo 3 · Vídeo 2 de 2'], despedida: ['Bien escrito no es lo mismo que cierto', 'Ahora te toca: la lectura y la práctica.'], tramos: [
    t('Un informe largo y bien escrito parece fiable. Por eso hay que revisarlo con más cuidado, no con menos. Cuatro pasos.', inicio),
    t('Uno: mira las referencias de las tres afirmaciones más importantes, y ábrelas.', ['', 'lista', 'Revisar el informe', [['Abre', 'las referencias de las tres afirmaciones clave'], ['Separa', 'lo de dentro y lo de fuera'], ['Busca', 'lo que falta'], ['Con el Analista,', 'pide las cuentas y comprueba una cifra']]], ['', 'paso', 0]),
    t('Dos: separa lo de dentro y lo de fuera. Lo que sale de internet puede ser de otra empresa con un nombre parecido.', ['', 'paso', 1]),
    t('Tres: busca lo que falta. Si sabes que hubo una incidencia en marzo y no aparece, pregúntale por ella.', ['', 'paso', 2]),
    t('Cuatro: con el Analista, pide las cuentas. Te enseña los pasos que ha seguido. Comprueba una cifra a mano con la hoja.', ['', 'paso', 3]),
    t('Esto vale también sin licencia: cualquier informe largo hecho con IA se revisa igual.', ['', 'pie', 'Vale para cualquier informe hecho con IA.']),
    t('Y si vas a enviarlo a otra persona, dilo: lo ha preparado Copilot y lo has revisado tú.', ['', 'docu', 'Al enviar el informe', 'Informe preparado con Copilot y revisado por el equipo de compras.', 'Ejemplo inventado', 'si'], ['lo ha preparado Copilot', 'marca', 'preparado con Copilot']),
    t('Referencias, dentro y fuera, lo que falta, las cuentas. Y decir que lo ha hecho la IA.', fin),
  ] },
};
