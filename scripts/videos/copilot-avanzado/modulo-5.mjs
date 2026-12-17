/** Curso «Copilot con los datos de tu empresa», módulo 5. Hojas explicativas: Copilot Studio se paga aparte y no
 *  se ha abierto con la cuenta del curso, así que no hay capturas. Ejemplo inventado. */
import { t, inicio, fin } from '../guion.mjs';
const nota = 'Ejemplo inventado';
export default {
  que: { nota, portada: ['Qué añade Copilot Studio', 'Módulo 5 · Vídeo 1 de 2'], despedida: ['Para agentes que hacen cosas', 'Siguiente vídeo: cuándo compensa y cómo se paga.'], tramos: [
    t('El agente del módulo anterior contesta preguntas con un manual. Cuando necesitas que un agente haga cosas, hace falta Copilot Studio.', inicio),
    t('Hacer cosas es, por ejemplo, consultar el estado de un pedido en el programa de la empresa, abrir una incidencia, o reservar la furgoneta.', ['', 'lista', 'Hacer cosas, no solo contestar', [['«¿En qué estado está el pedido 4512?»'], ['«Abre una incidencia de mantenimiento.»'], ['«Reserva la furgoneta para el martes.»']], 'Ejemplos inventados'], ['', 'paso', 0], ['abrir una incidencia', 'paso', 1], ['o reservar la furgoneta', 'paso', 2]),
    t('Comparamos los dos. Los dos contestan con documentos.', ['', 'tabla', 'Agente de Copilot o de Copilot Studio', ['', 'Agente de Copilot', 'Copilot Studio'], [['Contesta con documentos', 'Sí', 'Sí'], ['Hace acciones', 'Muy limitado', 'Sí, con conectores'], ['Dónde se usa', 'Copilot y Teams', 'También una web y otros canales'], ['Quién lo usa', 'La empresa', 'También clientes'], ['Quién lo crea', 'Cualquiera', 'Alguien con formación técnica']], '', 28], ['Los dos contestan', 'fila', 0]),
    t('Pero las acciones, con conectores y flujos, son de Copilot Studio.', ['', 'fila', 1]),
    t('Un agente de Studio puede estar en una web, y lo pueden usar clientes, no solo la gente de la empresa.', ['', 'fila', 2], ['y lo pueden usar clientes', 'fila', 3]),
    t('Y no lo hace cualquiera: hace falta algo de formación técnica.', ['', 'fila', 4]),
    t('Un aviso. Un agente que atiende a clientes desde la web es un sistema de IA que habla con personas de fuera.', ['', 'docu', 'Si atiende a clientes', 'Tienen que saber que hablan con una IA.\nAlguien de la empresa revisa lo que contesta.', 'Obligatorio, no opcional', 'si']),
    t('Tienen que saber que hablan con una IA. Y alguien de la empresa tiene que revisar lo que contesta.', ['', 'marca', 'que hablan con una IA'], ['Y alguien', 'marca', 'revisa lo que contesta']),
    t('Para contestar dudas con documentos, basta el agente de Copilot. Studio, para lo que hace cosas.', fin),
  ] },
  cuando: { nota, portada: ['Cuándo compensa y cómo se paga', 'Módulo 5 · Vídeo 2 de 2'], despedida: ['Pide una estimación antes de empezar', 'Ahora te toca: la lectura y la práctica.'], tramos: [
    t('Copilot Studio compensa cuando hay una tarea repetida que toca un programa. Si solo hay que contestar dudas, no.', inicio),
    t('No va incluido sin más. Se paga por uso, con créditos de Copilot: cada respuesta o acción del agente gasta créditos.', ['', 'lista', 'Cómo se paga', [['Por uso:', 'créditos de Copilot'], ['Un paquete', 'de créditos al mes'], ['O pagar', 'lo que se gaste']], 'Los precios cambian: mira la página de Microsoft'], ['', 'paso', 0]),
    t('Se puede contratar un paquete al mes, o pagar lo que se gaste. Los precios cambian, así que mira la página de Microsoft antes de decidir.', ['', 'paso', 1], ['o pagar lo que', 'paso', 2]),
    t('Antes de empezar, pide una estimación: cuántas personas lo usarán, cuántas preguntas al día y cuántas acciones.', ['', 'lista', 'Para pedir una estimación', [['¿Cuántas personas', 'lo usarán?'], ['¿Cuántas preguntas', 'al día?'], ['¿Cuántas acciones', 'hará?']]], ['cuántas personas', 'paso', 0], ['cuántas preguntas', 'paso', 1], ['y cuántas acciones', 'paso', 2]),
    t('Un agente pequeño para el equipo cuesta poco. Uno abierto a clientes en la web puede costar mucho más.', ['', 'pie', 'Equipo pequeño: poco. Abierto a clientes: mucho más.']),
    t('Y conviene que lo administre una sola persona, o el proveedor informático. Revisa los agentes antes de publicarlos, decide qué conectores pueden usar y vigila el gasto cada mes.', ['', 'lista', 'Una persona responsable', [['Revisa', 'los agentes antes de publicarlos'], ['Decide', 'qué conectores pueden usar'], ['Vigila', 'el gasto de créditos cada mes']]], ['Revisa los agentes', 'paso', 0], ['decide qué conectores', 'paso', 1], ['y vigila el gasto', 'paso', 2]),
    t('Si cada uno crea agentes por su cuenta, en seis meses nadie sabe cuántos hay. De eso va el último módulo.', ['', 'pie', 'Si no, en seis meses nadie sabe cuántos agentes hay.']),
    t('Tarea repetida que toca un programa, estimación antes y una persona responsable.', fin),
  ] },
};
