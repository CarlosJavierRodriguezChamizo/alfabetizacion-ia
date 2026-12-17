/** Curso «Usar Claude en tu trabajo», módulo 1. Capturas reales de claude.ai (17-12-2026), con los datos de la cuenta desenfocados. */
import { t, inicio, fin } from '../guion.mjs';
const nota = 'Capturas reales de claude.ai · Datos de la cuenta desenfocados';
const INICIO = ['', 'pantalla', 'inicio.png', 'Claude, pantalla de inicio', 'Captura real · datos de la cuenta desenfocados'];
export default {
  pantalla: { nota, portada: ['La pantalla de Claude', 'Módulo 1 · Vídeo 1 de 2'], despedida: ['Una caja, un más y un chat por tema', 'Siguiente vídeo: los ajustes del primer día.'], leido: [['claude punto ai', 'claude.ai']], tramos: [
    t('Este curso va de usar Claude en el trabajo de cada día: correos, resúmenes, hojas de cálculo y clientes. Empezamos por lo básico, la pantalla.', inicio),
    t('Claude se abre en el navegador, en claude punto ai, o con su aplicación. Hace falta una cuenta. Esto es lo que ves al entrar. Lo borroso son los datos de nuestra cuenta, que no hacen falta.', INICIO),
    t('En el centro, la caja de texto. Ahí escribes lo que le pides, y pulsas Intro para enviarlo.', ['', 'foco', 37.2, 40.5, 45.6, 11.5]),
    t('Dentro de la caja, el signo más. Sirve para subir un documento o una imagen.', ['', 'foco', 37.6, 47.8, 2.6, 3.6]),
    t('Debajo, a la derecha, el modelo. Claude tiene varias versiones. Para el día a día, deja la que viene.', ['', 'foco', 66.4, 52.6, 8.8, 3.6]),
    t('A la izquierda, la barra lateral. Arriba, «Nuevo», para empezar otro chat. Debajo, tus conversaciones anteriores.', ['', 'foco', 0.5, 5.2, 19.2, 4]),
    t('Cada conversación es un chat. Mientras sigues en él, tiene en cuenta todo lo anterior. Para un tema nuevo, empieza un chat nuevo: así no arrastra lo de antes.', ['', 'sinfoco']),
    t('Abajo a la izquierda está tu nombre. Al pulsarlo se abren los ajustes.', ['', 'foco', 0, 95.2, 20, 4.8]),
    t('Y arriba a la derecha, un fantasma: el chat de incógnito. Lo vemos en el siguiente vídeo, con los ajustes que conviene cambiar el primer día.', ['', 'foco', 97.3, 0.6, 2.4, 3.6]),
    t('Una cosa más: si tu empresa te da una cuenta, usa esa, no la personal.', fin),
  ] },
  ajustes: { nota, portada: ['Los ajustes del primer día', 'Módulo 1 · Vídeo 2 de 2'], despedida: ['Privacidad, incógnito y memoria', 'Ahora te toca: la lectura y la práctica.'], tramos: [
    t('Antes de escribir nada del trabajo en Claude, hay un ajuste que conviene cambiar. Se tarda medio minuto.', inicio),
    t('Pulsa en tu nombre, abajo a la izquierda, y después en Ajustes. En la lista de la izquierda, elige «Privacidad».', ['', 'pantalla', 'm1-privacidad.png', 'Ajustes de Claude: Privacidad', 'Captura real · datos de la cuenta desenfocados'], ['elige', 'foco', 15.6, 49.1, 13, 4.1]),
    t('Busca la opción «Ayuda a mejorar nuestros modelos de IA». Si está activada, tus chats pueden usarse para entrenar los modelos de Anthropic.', ['', 'foco', 30.7, 62.4, 54.4, 8.8]),
    t('En esta cuenta está activada: el interruptor está en azul. Púlsalo para apagarlo. Tiene que quedar en gris.', ['', 'foco', 81.3, 64, 4, 5]),
    t('Para algo puntual que no quieres que se guarde, está el chat de incógnito, el fantasma de arriba a la derecha.', ['', 'pantalla', 'm1-incognito.png', 'Chat de incógnito', 'Captura real'], ['', 'foco', 1, 0.8, 7.4, 3.6]),
    t('Lo dice la propia pantalla: estos chats no aparecen en tu historial ni en tu memoria, y no se usan para entrenar a Claude.', ['', 'foco', 35.4, 67.2, 29, 7.6]),
    t('Hablando de memoria. Claude puede recordar cosas de chats anteriores, para no preguntártelas otra vez. Está en Ajustes, en «Tu Claude».', ['', 'pantalla', 'm1-memoria.png', 'Ajustes de Claude: Tu Claude', 'Captura real · datos de la cuenta desenfocados'], ['Está en Ajustes', 'foco', 15.6, 36, 13, 4.2]),
    t('Aquí ves qué recuerda, lo puedes borrar o apagar. Para el trabajo, mejor que no recuerde nada que no quieras.', ['', 'foco', 30.7, 53.6, 54.4, 12]),
    t('Y la regla que no cambia con ningún ajuste: no escribas datos personales de nadie, ni información confidencial de la empresa. Los ajustes reducen el riesgo, no lo quitan.', ['', 'lista', 'Lo del primer día', [['Desactiva «Ayuda a mejorar nuestros modelos de IA».', 'En Ajustes, Privacidad.'], ['Para algo puntual, chat de incógnito.', 'No queda en el historial ni entrena.'], ['Y aun así, nada de datos personales.', 'Ni información confidencial de la empresa.']]], ['', 'paso', 0], ['no escribas', 'paso', 2], ['Los ajustes', 'pie', 'Los ajustes reducen el riesgo, no lo quitan.']),
    t('Una última cosa: gratis o de pago. El plan gratuito alcanza para correos, resúmenes, dudas y fórmulas. Tiene un límite de uso: si lo usas mucho, te pide esperar unas horas.', ['', 'tabla', 'Gratis o de pago', ['', 'Gratuito', 'Pro o Max'], [['Para qué alcanza', 'Correos, resúmenes, dudas y fórmulas', 'Lo mismo, más a menudo'], ['Límite de uso', 'Sí: pide esperar', 'Mucho más alto'], ['Modelos', 'Menos donde elegir', 'Todos'], ['Para empresas', 'No', 'Planes Team y Enterprise']], 'Resumen de la página de precios de Claude', 30], ['', 'fila', 0], ['Tiene un límite', 'fila', 1]),
    t('Los de pago dejan usarlo mucho más y elegir entre más modelos. Y para empresas hay planes de equipo, con más control sobre los datos.', ['', 'fila', 2], ['Y para empresas', 'fila', 3]),
    t('Empieza con el gratuito. Si un día te quedas corto a menudo, es buen momento para hablar con tu empresa de un plan de pago.', ['', 'fila', -1]),
    t('Ahora te toca: abajo tienes la lectura y una práctica para dejar tu cuenta preparada.', fin),
  ] },
};
