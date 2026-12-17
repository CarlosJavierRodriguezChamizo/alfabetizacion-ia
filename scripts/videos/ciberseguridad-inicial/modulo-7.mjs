/** Curso «Ciberseguridad básica para tu empresa», módulo 7. RGPD arts. 28, 32, 33 y 34; caso Air Europa (AEPD, PS/00179/2020); datos AEPD 2025. Hotel inventado. */
import { t, inicio, fin } from '../guion.mjs';
const nota = 'Ejemplo inventado · RGPD y datos de la AEPD';
export default {
  brecha: { nota, portada: ['Brecha, registro y 72 horas', 'Módulo 7 · Vídeo 1 de 2'], despedida: ['Todo se apunta; lo que tiene riesgo, se avisa', 'Siguiente vídeo: avisar a los afectados y las sanciones.'], tramos: [
    t('El reglamento de protección de datos pide a cualquier empresa medidas de seguridad a la medida del riesgo. Es el artículo treinta y dos. Y dice qué hacer cuando algo sale mal.', inicio),
    t('Lo primero, saber qué es una brecha. No hace falta un ataque.', ['', 'tabla', 'Tres tipos de brecha', ['Tipo', 'Ejemplo en un hotel inventado'], [['Confidencialidad', 'La lista de llegadas, enviada a un huésped'], ['Integridad', 'Alguien cambia datos de reservas'], ['Disponibilidad', 'Un ransomware cifra el programa de reservas']], 'Ejemplo inventado', 30]),
    t('Confidencialidad: alguien ve lo que no debía, como un correo con la lista de huéspedes enviado a quien no era.', ['', 'fila', 0]),
    t('Integridad: alguien cambia datos sin permiso.', ['', 'fila', 1]),
    t('Y disponibilidad: los datos dejan de estar accesibles. Un ransomware es una brecha, aunque no se lleven nada.', ['', 'fila', 2]),
    t('Segundo: todas las brechas se apuntan en un registro. También las que no se notifican. Basta una hoja con estas columnas.', ['', 'lista', 'El registro de incidentes', [['Fecha y hora.', 'Del incidente y de cuándo os enterasteis.'], ['Qué pasó.', 'En dos o tres frases.'], ['Datos y personas.', 'Qué datos y de cuántas.'], ['Consecuencias y medidas.', 'Qué puede pasar y qué se hizo.'], ['Avisos.', 'A la AEPD y a los afectados, o por qué no.']]], ['', 'paso', 0], ['', 'paso', 1], ['', 'paso', 2], ['', 'paso', 3], ['', 'paso', 4]),
    t('Tercero: si la brecha puede suponer un riesgo para las personas, se notifica a la agencia en setenta y dos horas desde que os enteráis.', ['', 'docu', 'Artículo 33 del RGPD', 'Notificar a la AEPD en 72 horas desde que la empresa se entera, si hay riesgo para las personas.\nSe puede notificar lo que se sabe y completarlo después.\nSi es tarde, hay que explicar por qué.', 'Resumen del artículo 33']),
    t('No hace falta tenerlo todo. Se notifica lo que se sabe, y se completa después.', ['', 'marca', 'Se puede notificar lo que se sabe y completarlo después.']),
    t('¿Dudas de si hay que notificar? La herramienta gratuita Asesora Brecha, de la agencia, te lo dice con unas pocas preguntas.'),
    t('Siguiente vídeo: cuándo hay que avisar también a los afectados, y las sanciones en su sitio.', fin),
  ] },
  sanciones: { nota, portada: ['Avisar a los afectados y las sanciones', 'Módulo 7 · Vídeo 2 de 2'], despedida: ['Lo que se sanciona es no hacer nada y esconderlo', 'Ahora te toca: la lectura y la práctica.'], tramos: [
    t('Si el riesgo es alto, además de a la agencia, hay que avisar a las personas afectadas. Es el artículo treinta y cuatro.', inicio),
    t('Un ejemplo inventado. El programa de reservas de un hotel sufre un acceso, y se han podido ver datos y tarjetas de clientes.', ['', 'docu', 'Aviso a los clientes', 'El programa de reservas que usamos ha sufrido un acceso no autorizado y han podido verse sus datos de reserva y de tarjeta.\nLe recomendamos revisar los cargos de su tarjeta y avisar a su banco si ve alguno que no reconozca.', 'Ejemplo inventado', 'si']),
    t('El aviso va en lenguaje claro: qué ha pasado, y qué puede hacer cada uno.', ['', 'marca', 'ha sufrido un acceso no autorizado'], ['y qué puede', 'marca', 'revisar los cargos de su tarjeta']),
    t('Aunque la brecha sea del proveedor, la notificación le toca al hotel. Por eso el contrato con el proveedor tiene que obligarle a avisar enseguida.'),
    t('¿Y las sanciones? Pueden llegar a millones de euros. Un caso real: la agencia multó a Air Europa con seiscientos mil euros por un robo de datos de tarjetas.', ['', 'docu', 'Air Europa (AEPD, 2021)', '600.000 € por dos infracciones:\nno proteger bien los datos (artículo 32)\ny notificar más de un mes tarde (artículo 33).\nLa Audiencia Nacional confirmó la multa.', 'Fuente: AEPD, procedimiento PS/00179/2020']),
    t('Por dos cosas: no proteger bien los datos, y avisar más de un mes tarde. La Audiencia Nacional confirmó la multa.', ['', 'marca', 'no proteger bien los datos'], ['y avisar', 'marca', 'notificar más de un mes tarde']),
    t('Pero mira el otro dato. En dos mil veinticinco llegaron a la agencia dos mil setecientas sesenta y cinco notificaciones de brechas.', ['', 'tabla', 'AEPD, 2025', ['Qué', 'Cuántas'], [['Brechas notificadas', '2.765'], ['Pasaron a investigación más a fondo', '11']], 'Fuente: AEPD, 23-1-2026', 62], ['', 'fila', 0]),
    t('Y solo once pasaron a una investigación más a fondo, por ser graves y con indicios de falta de diligencia.', ['', 'fila', 1]),
    t('Notificar bien y a tiempo no te pone en el punto de mira. Lo que se sanciona es no haber puesto medidas, y esconder lo que pasó.'),
    t('Ahora te toca: en la práctica decides, en tres casos, si es una brecha y a quién hay que avisar.', fin),
  ] },
};
