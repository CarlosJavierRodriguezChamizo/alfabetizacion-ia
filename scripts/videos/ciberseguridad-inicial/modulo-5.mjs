/** Curso «Ciberseguridad básica para tu empresa», módulo 5. Ejemplos inventados; recomendaciones de INCIBE. */
import { t, inicio, fin } from '../guion.mjs';
const nota = 'Ejemplo inventado';
export default {
  copias: { nota, portada: ['Copias que sobreviven', 'Módulo 5 · Vídeo 1 de 2'], despedida: ['Una copia sin probar es una esperanza', 'Siguiente vídeo: si aparece una nota de rescate.'], tramos: [
    t('El ransomware es un programa que cifra los archivos de la empresa y pide un rescate para devolverlos.', inicio),
    t('Contra él hay dos defensas que no fallan. La primera: equipos al día.', ['', 'lista', 'Equipos al día', [['Actualizaciones automáticas.', 'Sistema, navegador y móvil.'], ['No aplazarlas días.', 'Reinicia al final de la jornada.'], ['Lo que nadie mira.', 'El router, la impresora, el programa viejo.']]], ['', 'paso', 0]),
    t('Actualizaciones automáticas en el sistema, el navegador y el móvil. Sin aplazarlas días. Y ojo con lo que nadie mira: el router, la impresora, el programa de facturación de hace años.', ['Sin aplazarlas', 'paso', 1], ['Y ojo', 'paso', 2]),
    t('La segunda defensa: copias de seguridad. Pero no cualquier copia.', ['', 'docu', 'La copia de un taller', 'Copia diaria en un disco externo.\nEl disco está siempre enchufado al servidor.', 'Ejemplo inventado', 'no']),
    t('Esta, por ejemplo, no sirve. Un disco siempre enchufado al servidor se cifra con todo lo demás.', ['', 'marca', 'siempre enchufado al servidor']),
    t('INCIBE recomienda la regla tres, dos, uno.', ['', 'tabla', 'La regla 3-2-1', ['Número', 'Qué quiere decir'], [['3 copias', 'El original y dos más'], ['2 soportes', 'Por ejemplo, un disco y la nube'], ['1 fuera y desconectada', 'O en un servicio con versiones que no se borran']], 'Recomendación de INCIBE', 36]),
    t('Tres copias de lo importante. En dos soportes distintos, por ejemplo un disco y la nube. Y una, fuera de la oficina y desconectada.', ['', 'fila', 0], ['En dos', 'fila', 1], ['Y una', 'fila', 2]),
    t('Y lo que casi nadie hace: probar a recuperar algo de vez en cuando. Una copia que nunca se ha probado es una esperanza, no una copia.'),
    t('Así queda la del taller: copia diaria en la nube con versiones, y un disco que se conecta los viernes y se guarda en otro sitio.', ['', 'docu', 'La copia del taller, arreglada', 'Copia diaria en la nube, con versiones.\nUn disco que se conecta los viernes y se guarda en otro sitio.\nUna prueba de recuperación al mes.', 'Ejemplo inventado', 'si']),
    t('Siguiente vídeo: qué hacer si aparece una nota de rescate.', fin),
  ] },
  rescate: { nota, portada: ['Si aparece una nota de rescate', 'Módulo 5 · Vídeo 2 de 2'], despedida: ['Desconectar, avisar y no pagar', 'Ahora te toca: la lectura y la práctica.'], tramos: [
    t('Enciendes el ordenador y aparece esto. Es inventado, pero muy parecido a los de verdad.', inicio),
    t('Tus archivos están cifrados. Para recuperarlos, paga en las próximas cuarenta y ocho horas.', ['', 'docu', 'En la pantalla', 'TUS ARCHIVOS HAN SIDO CIFRADOS.\nPara recuperarlos, paga en las próximas 48 horas. Si apagas el equipo o avisas a alguien, los perderás.', 'Ejemplo inventado', 'no']),
    t('Fíjate en las presiones de siempre: prisa, y que no avises a nadie.', ['', 'marca', 'en las próximas 48 horas'], ['y que no', 'marca', 'avisas a alguien']),
    t('Lo que se hace es justo lo contrario. Cuatro pasos.', ['', 'lista', 'Si aparece una nota de rescate', [['Desconecta de la red.', 'Cable y wifi.'], ['No lo apagues.', 'Hace falta para investigar.'], ['Avisa enseguida.', 'A quien lleve la informática.'], ['No pagues.', 'Y llama al 017.']]]),
    t('Primero, desconecta el equipo de la red. El cable y la wifi. Así no se extiende a otros ordenadores.', ['', 'paso', 0]),
    t('Segundo, no lo apagues ni borres nada. Puede hacer falta para saber qué ha pasado.', ['', 'paso', 1]),
    t('Tercero, avisa enseguida a quien lleve la informática. Sin vergüenza: cuanto antes, menos daño.', ['', 'paso', 2]),
    t('Y cuarto, no pagues. INCIBE lo desaconseja: no garantiza que recuperes nada y paga el siguiente ataque. Llama al cero diecisiete, que es gratis.', ['', 'paso', 3]),
    t('Para que no llegue a pasar: bloqueo de pantalla, disco cifrado en los portátiles, y nada de bancos ni programas de la empresa desde la wifi de un hotel o una cafetería.'),
    t('Ahora te toca: en la práctica revisas tu equipo y vuestras copias.', fin),
  ] },
};
