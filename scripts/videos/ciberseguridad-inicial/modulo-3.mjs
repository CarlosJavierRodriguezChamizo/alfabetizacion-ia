/** Curso «Ciberseguridad básica para tu empresa», módulo 3. Correos y empresas inventados. */
import { t, inicio, fin } from '../guion.mjs';
const nota = 'Ejemplo inventado';
const CORREO = 'De: Dirección <gerencia@talleresribera.es>\nNecesito que hagas hoy una transferencia urgente a un proveedor nuevo. Es una operación delicada, mejor que no lo comentes. Te paso la cuenta en el siguiente correo. Gracias.';
const PROVEEDOR = 'De: Recambios Alba <facturacion@recambiosalba.es>\nOs adjuntamos la factura de noviembre. Por un cambio de entidad, a partir de ahora los pagos deben hacerse a la cuenta que figura en la factura. Os agradeceríamos el pago antes del viernes.';
export default {
  senales: { nota, portada: ['Las tres señales', 'Módulo 3 · Vídeo 1 de 2'], despedida: ['Si van juntas, para', 'Siguiente vídeo: el proveedor que cambia de banco.'], tramos: [
    t('Correos, mensajes y llamadas trampa. Son casi un tercio de las consultas que recibe el cero diecisiete.', inicio),
    t('Llega este correo a la administración de un taller. Es inventado. Está bien escrito, viene de la dirección de la empresa, y no tiene ni una falta.', ['', 'docu', 'Correo recibido', CORREO, 'Ejemplo inventado']),
    t('No te fijes en cómo está escrito. Fíjate en lo que pide. Busca tres señales.'),
    t('Primera: alguien con autoridad. Aquí, la dirección.', ['', 'marca', 'Dirección']),
    t('Segunda: prisa. Hoy, urgente.', ['', 'marca', 'hoy una transferencia urgente']),
    t('Tercera: algo fuera de lo normal. Un pago a un proveedor nuevo, y además en secreto.', ['', 'marca', 'a un proveedor nuevo'], ['y además', 'marca', 'mejor que no lo comentes']),
    t('Cuando las tres van juntas, para. Aunque el mensaje esté perfecto. Con la inteligencia artificial, lo estará.', ['', 'lista', 'Las tres señales', [['Autoridad o confianza.', 'Tu jefe, tu banco, un proveedor.'], ['Prisa.', 'Hoy, en una hora, o se bloquea.'], ['Algo fuera de lo normal.', 'Una cuenta nueva, un código, secreto.']]], ['', 'paso', 0], ['para', 'paso', 1], ['Aunque', 'paso', 2]),
    t('¿Y si viene de la dirección auténtica? Puede pasar: si a alguien le roban el correo, el engaño sale de su cuenta de verdad. Por eso importan más las señales que el remitente.'),
    t('Lo mismo vale para un SMS o una llamada. Si te piden un código, que instales un programa o que pagues algo pequeño en un enlace, cuelga y compruébalo tú.'),
    t('Y si ya has hecho clic, dilo enseguida. Avisar rápido es lo que más reduce el daño.', fin),
  ] },
  proveedor: { nota, portada: ['El proveedor que cambia de banco', 'Módulo 3 · Vídeo 2 de 2'], despedida: ['Ningún cambio de cuenta sin una llamada', 'Ahora te toca: la lectura y la práctica.'], tramos: [
    t('Es el fraude que más dinero cuesta a las pymes. Y casi no se nota.', inicio),
    t('El proveedor de recambios de un taller, el de siempre, manda la factura del mes. Todo es real, salvo una cosa.', ['', 'docu', 'Correo del proveedor', PROVEEDOR, 'Ejemplo inventado']),
    t('El número de cuenta. Dicen que han cambiado de banco, y la cuenta nueva es la del estafador.', ['', 'marca', 'a la cuenta que figura en la factura']),
    t('Y la prisa, claro: antes del viernes.', ['', 'marca', 'antes del viernes']),
    t('La dirección es la de siempre, porque al proveedor le han robado el correo. Si contestas al correo para preguntar, te contesta el estafador.'),
    t('La defensa no es tener buen ojo. Es una regla que todo el mundo sigue.', ['', 'lista', 'La regla del cambio de cuenta', [['Ningún cambio sin llamada.', 'Al teléfono que ya teníais.'], ['Nunca al número del correo.', 'Ni al de la factura nueva.'], ['Pagos grandes, dos firmas.', 'Dos personas lo aprueban.']]], ['', 'paso', 0]),
    t('Ningún cambio de cuenta bancaria se acepta sin una llamada al teléfono que ya teníais en la ficha. Nunca al que viene en el correo o en la factura.', ['Nunca al', 'paso', 1]),
    t('Y los pagos importantes los aprueban dos personas.', ['', 'paso', 2]),
    t('Un proveedor de verdad prefiere cobrar un día tarde a que su dinero se vaya a otra cuenta.'),
    t('Ahora te toca: en la práctica revisas este correo y escribes la regla para tu empresa.', fin),
  ] },
};
