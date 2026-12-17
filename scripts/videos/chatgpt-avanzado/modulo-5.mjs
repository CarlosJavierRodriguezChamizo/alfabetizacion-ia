/** Curso «ChatGPT que trabaja por ti», módulo 5. Encargo real a ChatGPT Work con una cuenta Plus (17-12-2026): solo información pública,
 *  sin formularios ni registros. Se oculta el nombre de la cuenta. */
import { t, inicio, fin } from '../guion.mjs';
const nota = 'Encargo de ejemplo · Resultado real de ChatGPT Work, sin retocar';
const PANT = (f, titulo) => ['', 'pantalla', f, titulo, 'Captura real · cuenta Plus'];
const ENCARGO = 'Busca cinco proveedores de cajas de cartón para envíos en la Comunidad Valenciana. Para cada uno, apunta en una hoja de cálculo: web, pedido mínimo, plazo de entrega y si publican precios. Está terminado cuando la hoja tenga las cinco filas. No rellenes formularios, no te registres en ninguna web y no contactes con nadie.';
export default {
  encargar: { nota, portada: ['Encargar una tarea a Work', 'Módulo 5 · Vídeo 1 de 2'], despedida: ['Resultado, terminado y límites', 'Siguiente vídeo: vigilarlo y revisar lo que entrega.'], tramos: [
    t('ChatGPT Work sirve para encargar una tarea entera, no una respuesta. Busca, abre páginas, lee tus aplicaciones y te entrega un archivo. Sustituye al antiguo modo agente.', inicio),
    t('Se activa arriba, con el selector Work.', PANT('m5-work.png', 'El selector Work'), ['', 'foco', 51, 0.6, 16.5, 4.6]),
    t('Funciona bien con tareas largas, aburridas y fáciles de comprobar: comparar tarifas, revisar webs, preparar una presentación. Lo que compromete a la empresa, firmar, pagar o enviar, puede prepararlo, pero lo cierras tú.', ['', 'sinfoco']),
    t('Un encargo es una petición normal con dos cosas más. Una tienda online necesita proveedores de cajas. Primero, el resultado: cinco proveedores, en una hoja, con estos cuatro datos.', ['', 'docu', 'El encargo', ENCARGO, 'Encargo de ejemplo'], ['Primero', 'marca', 'apunta en una hoja de cálculo: web, pedido mínimo, plazo de entrega y si publican precios.']),
    t('Segundo, cuándo está terminado: cuando la hoja tenga las cinco filas. Así sabe cuándo parar.', ['', 'marca', 'Está terminado cuando la hoja tenga las cinco filas.']),
    t('Y tercero, los límites: no rellenes formularios, no te registres y no contactes con nadie.', ['', 'marca', 'No rellenes formularios, no te registres en ninguna web y no contactes con nadie.']),
    t('Se escribe en la caja de Work, como cualquier petición, y se envía.', PANT('m5-encargo.png', 'El encargo, en Work'), ['', 'foco', 32.5, 37.5, 53.5, 20]),
    t('Lo primero que hace es repetir los límites: usará solo información pública, sin formularios, sin registrarse y sin contactar con nadie.', PANT('m5-trabajando.png', 'Work, trabajando'), ['', 'foco', 21, 32, 56, 9]),
    t('Y empieza a buscar. Debajo ves las webs que va abriendo.', ['', 'foco', 21, 42.5, 56, 8]),
    t('En el siguiente vídeo, lo que entrega y cómo se revisa.', fin),
  ] },
  revisar: { nota, portada: ['Vigilar y revisar lo que entrega', 'Módulo 5 · Vídeo 2 de 2'], despedida: ['Revísalo como el trabajo de alguien nuevo', 'Ahora te toca: la lectura y la práctica.'], tramos: [
    t('Mientras Work trabaja, puedes hacer otra cosa. Pero hay cuatro momentos en los que te necesita.', inicio),
    t('Aprobar los accesos: te pide permiso antes de entrar en una web o iniciar sesión. Confirmar los pasos delicados: una reserva, un pago, un envío. Léelo antes de aceptar.', ['', 'lista', 'Cuándo te necesita', [['Aprobar los accesos.', 'Antes de entrar o iniciar sesión.'], ['Confirmar lo delicado.', 'Si dudas, di que no.'], ['Tomar el control.', 'Para iniciar sesión, por ejemplo.'], ['Pararlo.', 'Lo hecho no se deshace solo.']]], ['', 'paso', 0], ['Confirmar', 'paso', 1]),
    t('Tomar el control cuando se atasca, o cuando una web pide iniciar sesión. Y pararlo, en cualquier momento.', ['', 'paso', 2], ['Y pararlo', 'paso', 3]),
    t('Nunca escribas en el chat contraseñas, códigos ni datos de tarjeta. Si hace falta iniciar sesión, toma tú el control y hazlo tú.', ['', 'paso', -1], ['', 'pie', 'Ni contraseñas ni tarjetas en el chat.']),
    t('Nuestro encargo tardó unos dos minutos. Entregó la hoja, y una frase: no ha rellenado formularios, ni creado cuentas, ni contactado con nadie.', PANT('m5-hoja.png', 'Lo que entrega Work'), ['', 'foco', 53, 13, 47, 40], ['y una frase', 'foco', 19, 58.5, 33, 7]),
    t('Lo mejor de la hoja es esto: cuando un dato no aparece en la web, lo dice. «No indicado en la web». No se lo inventa.', PANT('m5-hoja-datos.png', 'Pedido mínimo y plazo'), ['', 'foco', 69, 36.5, 20, 9]),
    t('Aun así, revísalo como el trabajo de alguien nuevo en la empresa: útil, y hay que comprobarlo. Abre tres o cuatro de esas webs y mira que los datos coinciden.', ['', 'foco', 53, 22, 47, 30]),
    t('Si algo no cuadra, díselo en el mismo chat, y que lo corrija.', ['', 'sinfoco']),
    t('Ahora te toca: en la práctica escribes un encargo con resultado, terminado y límites.', fin),
  ] },
};
