/** Curso «Ciberseguridad básica para tu empresa», módulo 8. 017 de INCIBE; NIS2 (Directiva (UE) 2022/2555), estado en España a diciembre de 2026. Ejemplos inventados. */
import { t, inicio, fin } from '../guion.mjs';
const nota = 'Ejemplo inventado';
export default {
  hora: { nota, portada: ['La primera hora', 'Módulo 8 · Vídeo 1 de 2'], despedida: ['Avisar, desconectar y apuntarlo todo', 'Siguiente vídeo: el 017, NIS2 y tu plan.'], tramos: [
    t('Nadie está libre de un ataque. Lo que separa un susto de un desastre suele ser lo que se hace en la primera hora.', inicio),
    t('Un caso inventado. Viernes, doce y veinte. En administración se dan cuenta de que la factura que pagaron hace veinte minutos era falsa.', ['', 'docu', 'Viernes, 12:20', 'Se pagó una factura de 7.400 € a la cuenta que venía en un correo del proveedor.\nEl proveedor dice que no ha cambiado de banco.', 'Ejemplo inventado', 'no']),
    t('¿Qué va primero? El banco. Las primeras horas cuentan para retener la transferencia.', ['', 'lista', 'La primera hora', [['Llama al banco.', 'Si ha salido dinero.'], ['Avisa.', 'A tu responsable y a informática.'], ['Desconecta sin apagar.', 'El equipo afectado.'], ['Cambia contraseñas.', 'Empezando por el correo.'], ['Apunta la hora de todo.', 'Para el registro y la denuncia.']]], ['', 'paso', 0]),
    t('A la vez, avisa a tu responsable y a quien lleve la informática. Sin miedo a la bronca.', ['', 'paso', 1]),
    t('Si hay un equipo afectado, desconéctalo de la red, pero no lo apagues.', ['', 'paso', 2]),
    t('Si se han llevado una contraseña, cámbiala desde otro equipo, empezando por el correo.', ['', 'paso', 3]),
    t('Y apunta la hora de cada cosa: lo que viste, lo que hiciste y a quién avisaste.', ['', 'paso', 4]),
    t('Lo que no se hace: pagar un rescate, contestar al atacante, o intentar arreglarlo a escondidas.'),
    t('En este caso, además, hay que avisar a los clientes del proveedor. Si le han robado el correo, les escribirán a ellos con la misma trampa.'),
    t('Siguiente vídeo: la ayuda gratuita del cero diecisiete, NIS2 y tu plan de una página.', fin),
  ] },
  plan: { nota, portada: ['El 017, NIS2 y tu plan', 'Módulo 8 · Vídeo 2 de 2'], despedida: ['Prepáralo antes de necesitarlo', 'Ahora te toca: la lectura y la práctica.'], tramos: [
    t('Si te atacan, no estás solo. INCIBE tiene una línea de ayuda gratuita y confidencial: el cero diecisiete.', inicio),
    t('Atiende a empresas, autónomos y particulares, todos los días de ocho de la mañana a once de la noche. Por teléfono, por WhatsApp o por Telegram.', ['', 'tabla', 'Tu Ayuda en Ciberseguridad (INCIBE)', ['Canal', 'Dónde'], [['Teléfono', '017'], ['WhatsApp', '900 116 117'], ['Telegram', '@INCIBE017'], ['Horario', 'Todos los días, de 8:00 a 23:00']], 'Fuente: incibe.es', 40], ['', 'todas']),
    t('Merece la pena llamar incluso si no estás seguro de que haya sido un ataque.'),
    t('Ahora, NIS2. Es una directiva europea que obliga a gestionar riesgos y a avisar de incidentes graves, con un primer aviso en veinticuatro horas.', ['', 'lista', 'NIS2, en corto', [['Obliga sobre todo a medianas y grandes.', 'De sectores como energía, transporte, salud o agua.'], ['Te puede llegar como proveedor.', 'Tu cliente te pedirá medidas por contrato.'], ['En España, aún sin ley.', 'A diciembre de 2026 sigue el Real Decreto-ley 12/2018.']]], ['', 'paso', 0]),
    t('Obliga sobre todo a empresas medianas y grandes de ciertos sectores. Pero si trabajas para una, te puede pedir medidas por contrato.', ['Pero si', 'paso', 1]),
    t('En España, a diciembre de dos mil veintiséis, todavía no se ha aprobado la ley que la incorpora. Si tu empresa puede estar en esos sectores, pregúntalo a tu asesoría.', ['', 'paso', 2]),
    t('Y para terminar, tu plan de una página. Rellénalo y tenlo impreso, porque si te atacan quizá no puedas abrir el ordenador.', ['', 'tabla', 'Plan de una página', ['Qué', 'Quién o dónde'], [['Responsable de incidentes', 'Nombre y móvil'], ['Quién lleva la informática', 'Empresa o persona, y móvil'], ['Banco: teléfono de fraudes', 'El de la web o la tarjeta'], ['Ayuda gratuita', '017 · WhatsApp 900 116 117'], ['Protección de datos', 'Asesoría o delegado'], ['Copias de seguridad', 'Dónde están y quién recupera'], ['Notificar a la AEPD', 'sedeaepd.gob.es, en 72 horas']], 'Plantilla', 44], ['', 'todas']),
    t('Responsable, informática, banco, cero diecisiete, protección de datos, copias, y dónde notificar.'),
    t('Con esto y las costumbres del curso, la mayoría de los ataques se quedan en un intento.'),
    t('Ahora te toca: en la práctica ordenas la primera hora y repasas tu plan.', fin),
  ] },
};
