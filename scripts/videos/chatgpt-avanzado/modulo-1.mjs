/** Curso «ChatGPT que trabaja por ti», módulo 1. Capturas reales de chatgpt.com con una cuenta Plus (17-12-2026); solo se oculta el nombre de la cuenta. */
import { t, inicio, fin } from '../guion.mjs';
const nota = 'Capturas reales de ChatGPT · sin datos de nadie';
export default {
  planes: { nota, portada: ['Qué plan hace falta', 'Módulo 1 · Vídeo 1 de 2'], despedida: ['Business, o Plus para casi todo', 'Siguiente vídeo: quién decide y qué datos no se tocan.'], tramos: [
    t('En los niveles anteriores, ChatGPT contestaba a lo que le pedías. En este nivel hace cosas: sigue instrucciones guardadas, investiga, entra en tus aplicaciones y trabaja a una hora fijada aunque tú no estés.', inicio),
    t('Eso ahorra mucho tiempo, y también cambia el riesgo. Por eso este primer módulo no enseña ningún botón. Empieza por saber qué plan hace falta.'),
    t('El curso está pensado para ChatGPT Business, el plan para empresas. Por defecto, lo que escribes no se usa para entrenar sus modelos, y hay una persona que administra la cuenta.', ['', 'tabla', 'Qué hay en cada plan', ['', 'Business', 'Plus', 'Gratis'], [['Skills', 'Sí, compartidas', 'Sí, solo para ti', 'No'], ['Investigación avanzada', 'Sí', 'Sí', 'Con límites'], ['Conectar aplicaciones', 'Sí', 'Sí', 'Según la aplicación'], ['ChatGPT Work', 'Sí', 'Sí', 'Muy limitado'], ['Tareas programadas', 'Hasta 10', 'Hasta 5', 'Hasta 3']], 'Ayuda de OpenAI, diciembre de 2026', 34]),
    t('Con Plus, el plan individual, se puede seguir casi todo. La diferencia más visible: tus skills las usas tú solo, no se comparten con el equipo.', ['', 'fila', 0]),
    t('Lo demás está en los dos: investigación avanzada, aplicaciones conectadas, el modo Work y las tareas programadas. Con la versión gratuita, casi ninguna práctica se puede hacer entera.', ['', 'fila', 1], ['aplicaciones conectadas', 'fila', 2], ['el modo Work', 'fila', 3], ['y las tareas', 'fila', 4]),
    t('Los límites de uso cambian a menudo. Cada uno ve los suyos en Ajustes, Uso. Aquí, una cuenta Plus.', ['', 'pantalla', 'm1-uso.png', 'Ajustes → Uso', 'Captura real · cuenta Plus'], ['', 'foco', 31.5, 21.5, 55, 16]),
    t('Fíjate en esta línea: Work y otras funciones avanzadas comparten un límite cada cinco horas y otro semanal. Los chats normales no cuentan.', ['', 'foco', 31.5, 43, 55, 25]),
    t('Una cosa más: los GPT personalizados ya no existen. OpenAI los retiró el 11 de diciembre de 2026. Lo que hacían ahora lo hacen las skills, que vemos en el módulo dos.', ['', 'sinfoco'], ['', 'lista', 'Los GPT personalizados', [['Retirados el 11 de diciembre de 2026.'], ['Sus instrucciones pasan a ser skills.', 'Módulo 2.']]], ['', 'paso', 0], ['Lo que hacían', 'paso', 1]),
    t('En el siguiente vídeo: quién decide qué está permitido, y qué datos no se tocan nunca.', fin),
  ] },
  reglas: { nota, portada: ['Quién decide y qué datos no se tocan', 'Módulo 1 · Vídeo 2 de 2'], despedida: ['Lo mínimo, sin datos personales, y una persona revisa', 'Ahora te toca: la lectura y la práctica.'], tramos: [
    t('En Business, una persona de la empresa hace de administrador. Y decide cosas que afectan a todo este curso.', inicio),
    t('Qué aplicaciones se pueden conectar. Qué permisos tienen de entrada. Y quién puede crear skills y compartirlas con el equipo.', ['', 'lista', 'Lo que decide el administrador', [['Qué aplicaciones se pueden conectar.', 'Drive, SharePoint, Gmail…'], ['Qué permisos tienen de entrada.', 'Si preguntan antes de actuar.'], ['Quién crea y comparte skills.']]], ['', 'paso', 0], ['Qué permisos', 'paso', 1], ['Y quién', 'paso', 2]),
    t('Si una función de este curso no te aparece, lo más probable es que esté apagada en vuestra cuenta. No busques un atajo con tu cuenta personal: pregunta al administrador.', ['', 'paso', -1], ['', 'pie', 'Si algo no aparece, pregunta al administrador.']),
    t('Ahora, los datos. Las reglas son las de siempre, pero cambia la pregunta. Antes era: ¿qué pego en el chat? Ahora también es: ¿a qué le doy acceso?', ['', 'lista', 'Las reglas de datos', [['Nada personal ni confidencial.', 'Tampoco en documentos que lee por su cuenta.'], ['Conecta lo mínimo.', 'Una carpeta, no todo el Drive.'], ['Lo que envía, paga o borra, lo confirmas tú.'], ['Una persona revisa siempre.', 'Antes de que salga de la empresa.']]]),
    t('Nada personal ni confidencial. Da igual que esté en un documento que ChatGPT lee por su cuenta: si no lo pegarías, no se lo des a leer.', ['', 'paso', 0]),
    t('Conecta lo mínimo. Si la tarea necesita una carpeta, no le des todo el Drive.', ['', 'paso', 1]),
    t('Lo que envía, paga o borra, lo confirmas tú. ChatGPT puede preparar un correo; enviarlo es decisión tuya.', ['', 'paso', 2]),
    t('Y una persona revisa siempre el resultado antes de que salga de la empresa o se use para decidir algo.', ['', 'paso', 3]),
    t('Con esto claro, ya puedes empezar. Abajo tienes la lectura, y una práctica para comprobar qué tienes activado en tu cuenta.', fin),
  ] },
};
