/** Curso «Ciberseguridad básica para tu empresa», módulo 2. Ejemplos inventados. */
import { t, inicio, fin } from '../guion.mjs';
const nota = 'Ejemplo inventado';
export default {
  repetir: { nota, portada: ['Una contraseña no basta', 'Módulo 2 · Vídeo 1 de 2'], despedida: ['Una contraseña distinta para cada cosa', 'Siguiente vídeo: el segundo paso.'], tramos: [
    t('Si solo te quedas con una cosa de este curso, que sea esta: la forma más habitual de entrar en una empresa es con una contraseña robada.', inicio),
    t('¿Cómo se roba? Casi nunca adivinándola. Lo normal es que se filtre de otro sitio.', ['', 'lista', 'Cómo se roba una contraseña', [['Se filtra de otro servicio.', 'Una tienda, un foro, una aplicación.'], ['Un correo trampa.', 'Que imita la página de entrada.'], ['Un programa espía.', 'Que se instala sin darte cuenta.']]], ['', 'paso', 0]),
    t('Una tienda online donde compraste unas zapatillas sufre una filtración. Con un correo trampa que imita la página de tu banco. O con un programa espía.', ['Con un correo', 'paso', 1], ['O con un programa', 'paso', 2]),
    t('Ahora imagina que usas la misma contraseña en esa tienda y en el correo del trabajo.', ['', 'tabla', 'La misma contraseña en todas partes', ['Servicio', '¿Pueden entrar?'], [['Tienda de zapatillas (filtrada)', 'Sí'], ['Correo del trabajo', 'Sí'], ['Banco de la empresa', 'Sí']], 'Ejemplo inventado', 60], ['', 'fila', 0]),
    t('Quien la consiga la probará en tu correo, y en tu banco. Y no lo hará una persona: lo hará un programa, con miles de cuentas a la vez.', ['', 'fila', 1], ['y en tu banco', 'fila', 2]),
    t('Por eso la regla es una contraseña distinta para cada servicio. ¿Y cómo se recuerdan? No se recuerdan. Para eso está el gestor de contraseñas.', ['', 'lista', 'El gestor de contraseñas', [['Guarda todas, cifradas.', 'Tú recuerdas solo una.'], ['Las crea largas y al azar.', 'Sin tener que pensarlas.'], ['Solo rellena en la web de verdad.', 'En una copia, no.']]], ['', 'paso', 0]),
    t('Guarda todas las contraseñas cifradas. Tú recuerdas solo una. Y crea las demás largas y al azar.', ['Y crea', 'paso', 1]),
    t('Además, solo rellena la contraseña en la web de verdad. Si un correo te lleva a una copia de tu banco, no rellena nada. Es una pista muy valiosa.', ['', 'paso', 2]),
    t('Los navegadores y los móviles ya traen uno. Si tu empresa tiene uno aprobado, usa ese.'),
    t('Pero aunque la contraseña sea única, se puede robar. Por eso hace falta un segundo paso. Lo vemos en el siguiente vídeo.', fin),
  ] },
  segundo: { nota, portada: ['El segundo paso', 'Módulo 2 · Vídeo 2 de 2'], despedida: ['El código no se da a nadie', 'Ahora te toca: la lectura y la práctica.'], tramos: [
    t('La verificación en dos pasos es la medida que más protege, según la agencia de protección de datos.', inicio),
    t('Funciona así: además de la contraseña, el servicio te pide otra prueba. Un código en una aplicación del móvil, una notificación que apruebas o una llave física.', ['', 'lista', 'La verificación en dos pasos', [['La contraseña.', 'Lo que sabes.'], ['Otra prueba.', 'Una aplicación de códigos, una notificación o una llave.'], ['Resultado:', 'con la contraseña sola no entran.']]], ['', 'paso', 0], ['Un código', 'paso', 1]),
    t('Así, aunque roben la contraseña, no pueden entrar.', ['', 'paso', 2]),
    t('Actívala por este orden. Primero el correo, porque con él se recuperan todas las demás. Después el banco. Y luego todo lo que dé acceso a la empresa.', ['', 'tabla', 'Dónde activarla primero', ['Cuenta', 'Por qué'], [['1. El correo', 'Con él se recuperan las demás'], ['2. El banco', 'Es donde está el dinero'], ['3. Acceso remoto, nube, gestoría', 'Son la puerta de la empresa']], '', 44], ['', 'fila', 0], ['Después el banco', 'fila', 1], ['Y luego todo', 'fila', 2]),
    t('Mejor una aplicación o una llave que un SMS. INCIBE desaconseja el SMS porque es el más fácil de robar. Aunque si es lo único que hay, mejor eso que nada.'),
    t('Y ahora lo más importante. Ese código es tu segunda llave. Si lo das, todo lo anterior no sirve.', ['', 'docu', 'Llamada recibida', '«Le llamo del departamento de seguridad de su banco. Hemos detectado un cargo sospechoso. Para cancelarlo, dígame el código que le acaba de llegar.»', 'Ejemplo inventado', 'no']),
    t('Ningún banco te va a pedir ese código. Ni el servicio técnico, ni un compañero.', ['', 'marca', 'dígame el código que le acaba de llegar']),
    t('Lo que haces es colgar, y llamar tú al número que figura en tu tarjeta.'),
    t('Y si te llega una petición de acceso que no has hecho tú, recházala. Quiere decir que alguien tiene tu contraseña. Cámbiala.'),
    t('Ahora te toca: en la práctica revisas tus tres cuentas más importantes.', fin),
  ] },
};
