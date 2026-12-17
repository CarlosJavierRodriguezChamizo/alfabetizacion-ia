/** Curso «Usar ChatGPT en tu trabajo», módulo 1. Capturas reales de chatgpt.com sin iniciar sesión (17-12-2026). */
import { t, inicio, fin } from '../guion.mjs';
const nota = 'Ejemplo inventado · Respuestas reales de ChatGPT, sin retocar';
const INICIO = ['', 'pantalla', 'inicio-sin-sesion.png', 'ChatGPT, versión gratuita', 'Captura real · sin iniciar sesión'];
export default {
  pantalla: { nota, portada: ['La pantalla de ChatGPT', 'Módulo 1 · Vídeo 1 de 2'], despedida: ['Una caja, un más y un chat por tema', 'Siguiente vídeo: los ajustes del primer día.'], leido: [['chatgpt punto com', 'chatgpt.com']], tramos: [
    t('Este curso va de usar ChatGPT en el trabajo de cada día: correos, resúmenes, hojas de cálculo y clientes. Empezamos por lo básico, la pantalla.', inicio),
    t('ChatGPT se abre en el navegador, en chatgpt punto com. No hay que instalar nada. Esto es lo que ves la primera vez.', INICIO),
    t('En el centro, la caja de texto. Ahí escribes lo que le pides, y pulsas Intro para enviarlo.', ['', 'foco', 32, 47.5, 54, 7]),
    t('A su izquierda, el signo más. Sirve para adjuntar un documento o una imagen.', ['', 'foco', 32.4, 47.5, 4.4, 7]),
    t('A la izquierda, la barra lateral. Arriba está «Nuevo chat», y abajo del todo, los ajustes.', ['', 'foco', 0.4, 1, 18, 38.5], ['Arriba', 'foco', 0.4, 7, 18, 4.4], ['y abajo', 'foco', 0.4, 34.6, 18, 4.4]),
    t('Cada conversación es un chat. Mientras sigues en él, tiene en cuenta todo lo anterior. Para un tema nuevo, empieza un chat nuevo: así no arrastra lo de antes.', ['Para un tema', 'foco', 0.4, 7, 18, 4.4]),
    t('Arriba a la derecha, iniciar sesión. Se puede usar sin cuenta, pero no guarda las conversaciones y deja hacer menos cosas.', ['', 'foco', 80, 0.6, 19.5, 6]),
    t('Para el trabajo de cada día, lo normal es tener cuenta. Y si tu empresa te da una, usa esa, no la personal.', ['', 'sinfoco']),
    t('Y mira la línea de abajo del todo. Dice que pueden revisar los chats y usarlos para mejorar sus modelos.', ['', 'foco', 22, 96.6, 74, 3.2]),
    t('Eso se puede cambiar, y es lo primero que hay que hacer. Lo vemos en el siguiente vídeo.', fin),
  ] },
  ajustes: { nota, portada: ['Los ajustes del primer día', 'Módulo 1 · Vídeo 2 de 2'], despedida: ['Ajustes, controles de datos, desactivar', 'Ahora te toca: la lectura y la práctica.'], tramos: [
    t('Antes de escribir nada del trabajo en ChatGPT, hay un ajuste que conviene cambiar. Se tarda medio minuto.', inicio),
    t('En la barra lateral, pulsa en Ajustes. Si has iniciado sesión, lo encuentras en tu perfil, abajo a la izquierda.', INICIO, ['', 'foco', 0.4, 34.6, 18, 4.4]),
    t('Se abre esta pantalla. Busca el apartado «Controles de datos».', ['', 'pantalla', 'm1-ajustes.png', 'Ajustes de ChatGPT', 'Captura real · sin iniciar sesión'], ['', 'foco', 31.6, 32, 55, 34]),
    t('La primera opción es «Mejorar el modelo para todos». Si está activada, lo que escribes puede usarse para entrenar el sistema.', ['', 'foco', 31.6, 37.6, 55, 9]),
    t('Desactívala. El interruptor tiene que quedar apagado, en gris, como aquí.', ['apagado', 'foco', 81, 40, 5, 4.6]),
    t('Para algo puntual que no quieres que se guarde, existe el chat temporal. No aparece en el historial ni se usa para entrenar. Eso sí, OpenAI lo guarda hasta treinta días por seguridad.', ['', 'lista', 'Lo del primer día', [['Desactiva «Mejorar el modelo para todos».', 'En Ajustes, Controles de datos.'], ['Para algo puntual, chat temporal.', 'No queda en el historial ni entrena.'], ['Y aun así, nada de datos personales.', 'Ni información confidencial de la empresa.']]], ['', 'paso', 0], ['Para algo puntual', 'paso', 1]),
    t('Y la regla que no cambia con ningún ajuste: no escribas datos personales de nadie, ni información confidencial de la empresa. Los ajustes reducen el riesgo, no lo quitan.', ['', 'paso', 2], ['Los ajustes', 'pie', 'Los ajustes reducen el riesgo, no lo quitan.']),
    t('Una última cosa: gratis o de pago. La versión gratuita alcanza para correos, resúmenes, dudas y fórmulas. Tiene un límite de uso: si la usas mucho, baja de calidad o te pide esperar.', ['', 'tabla', 'Gratis o de pago', ['', 'Gratuita', 'De pago'], [['Para qué alcanza', 'Correos, resúmenes, dudas y fórmulas', 'Lo mismo, más a menudo'], ['Límite de uso', 'Sí', 'Mucho más alto'], ['Documentos e imágenes', 'Pocos al día', 'Muchos más'], ['Para empresas', 'No', 'Planes de equipo']], 'Resumen de la página de precios de OpenAI', 30], ['', 'fila', 0], ['Tiene un límite', 'fila', 1]),
    t('Las de pago dejan usarlo mucho más, y hay planes para equipos, con más control sobre los datos.', ['', 'fila', 2], ['y hay planes', 'fila', 3]),
    t('Empieza con la gratuita. Si un día te quedas corto a menudo, es buen momento para hablar con tu empresa de un plan de pago.', ['', 'fila', -1]),
    t('Ahora te toca: abajo tienes la lectura y una práctica para dejar tu cuenta preparada.', fin),
  ] },
};
