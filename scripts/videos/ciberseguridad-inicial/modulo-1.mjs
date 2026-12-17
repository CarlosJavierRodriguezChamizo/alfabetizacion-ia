/** Curso «Ciberseguridad básica para tu empresa», módulo 1. Ejemplos inventados; cifras de INCIBE y la AEPD con su fuente en el texto. */
import { t, inicio, fin } from '../guion.mjs';
const nota = 'Ejemplo inventado · Cifras de INCIBE y la AEPD';
export default {
  cambia: { nota, portada: ['Qué ha cambiado con la IA', 'Módulo 1 · Vídeo 1 de 2'], despedida: ['Los engaños de siempre, mejor hechos', 'Siguiente vídeo: cómo entran.'], tramos: [
    t('Este curso no va de meter miedo. Va de unas pocas costumbres que paran la mayoría de los ataques a empresas pequeñas.', inicio),
    t('Primero, los datos. En dos mil veinticinco, INCIBE gestionó más de ciento veintidós mil incidentes. Un veintiséis por ciento más que el año anterior.', ['', 'tabla', 'España, 2025', ['Qué', 'Cuánto'], [['Incidentes gestionados por INCIBE', '122.223'], ['Consultas a la línea 017', '142.767'], ['Brechas notificadas a la AEPD', '2.765']], 'Fuentes: INCIBE (9-2-2026) y AEPD (23-1-2026)', 62], ['', 'fila', 0]),
    t('Su línea de ayuda, el cero diecisiete, atendió casi ciento cuarenta y tres mil consultas. Y la agencia de protección de datos recibió dos mil setecientos sesenta y cinco avisos de brechas.', ['Su línea', 'fila', 1], ['Y la agencia', 'fila', 2]),
    t('¿Qué ha cambiado con la inteligencia artificial? Los engaños son los de siempre. Lo que ha cambiado es lo bien que salen.', ['', 'lista', 'Qué ha cambiado', [['Correos sin faltas.', 'En el tono de tu sector.'], ['Voces y caras.', 'Que se pueden imitar.'], ['Más intentos.', 'A cientos de empresas a la vez.']]]),
    t('Antes, un correo falso se notaba por las faltas. Ahora la inteligencia artificial lo escribe en un español perfecto.', ['', 'paso', 0]),
    t('Con unos segundos de audio se imita una voz, y con unas fotos, una cara en una videollamada.', ['', 'paso', 1]),
    t('Y lo que antes llevaba una tarde, ahora se hace a cientos de empresas a la vez.', ['', 'paso', 2]),
    t('Por eso este correo, inventado, ya no tiene nada raro a primera vista.', ['', 'docu', 'Correo recibido', 'Asunto: Actualización de datos de pago\nHola, os escribimos de Recambios Alba. Hemos cambiado de entidad bancaria. Os agradeceríamos que el próximo pago lo hicierais a la cuenta que figura en la factura adjunta.', 'Ejemplo inventado']),
    t('Lo que lo delata no es cómo está escrito, sino lo que pide: pagar a otra cuenta.', ['', 'marca', 'a la cuenta que figura en la factura adjunta']),
    t('En este curso vas a aprender a fijarte en eso. Siguiente vídeo: por dónde entran.', fin),
  ] },
  entran: { nota, portada: ['Por dónde entran', 'Módulo 1 · Vídeo 2 de 2'], despedida: ['Las defensas básicas siguen funcionando', 'Ahora te toca: la lectura y la práctica.'], tramos: [
    t('Casi nunca buscan a tu empresa en concreto. Buscan lo que tiene cualquier empresa.', inicio),
    t('Dinero, sobre todo transferencias. Contraseñas, empezando por la del correo. Datos de clientes o empleados. Y tu ordenador, como puerta para llegar a otros.', ['', 'lista', 'Qué buscan', [['Dinero.', 'Una transferencia a su cuenta.'], ['Contraseñas.', 'La del correo, la primera.'], ['Datos.', 'De clientes, pacientes o empleados.'], ['Tu equipo.', 'Para llegar a otros.']]], ['', 'paso', 0], ['Contraseñas', 'paso', 1], ['Datos de clientes', 'paso', 2], ['Y tu ordenador', 'paso', 3]),
    t('¿Y por dónde entran? La agencia de protección de datos lo dice claro.', ['', 'docu', 'AEPD, balance de brechas de 2025', 'La vía de entrada más habitual: credenciales comprometidas para acceder a VPN o aplicaciones web.\nLa medida más eficaz: el segundo factor de autenticación.', 'Resumen de la nota de la AEPD del 23-1-2026']),
    t('La entrada más habitual en dos mil veinticinco fue una contraseña robada.', ['', 'marca', 'credenciales comprometidas']),
    t('Y la medida que más protege, la verificación en dos pasos. Es el módulo dos.', ['', 'marca', 'el segundo factor de autenticación']),
    t('Un caso de este año. En septiembre, la agencia contó el primer aviso de una brecha ejecutada por un agente de inteligencia artificial.', ['', 'docu', 'AEPD, septiembre de 2026', 'El agente buscó vulnerabilidades.\nAccedió con un usuario y una contraseña válidos.\nEncontró él solo fallos en la aplicación.', 'Resumen del blog de la AEPD del 14-9-2026']),
    t('Lo importante es cómo entró: con un usuario y una contraseña válidos.', ['', 'marca', 'con un usuario y una contraseña válidos']),
    t('La inteligencia artificial no salta las defensas básicas. Aprovecha que no estén puestas.'),
    t('La otra gran puerta son los proveedores: la gestoría, el programa de reservas, la web. Lo verás en el módulo seis.'),
    t('Ahora te toca: en la práctica vas a mirar tu empresa como la miraría alguien de fuera.', fin),
  ] },
};
