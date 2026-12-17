import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import Stripe from 'stripe';
import { crearSimulador, eventoFactura, eventoPago, eventoSuscripcion, type Simulador } from './simulador.js';
import { BANCO, CURSOS, MODULOS, type Practica } from '../src/generado/curso.js';
import { corregir, elegirPreguntas, practicasPara } from '../src/lib/servidor/curso.js';
import { calcular } from '../src/lib/diagnostico.js';

let s: Simulador;
const api = async (n: string) => (await import(`../api/${n}.ts`)) as Record<'GET' | 'POST', (r: Request) => Promise<Response>>;
const get = async (n: string, q = '', token?: string) => (await api(n)).GET(new Request(`http://x.test/api/${n}${q}`, { headers: token ? { authorization: `Bearer ${token}` } : {} }));
const post = async (n: string, d: unknown, token?: string) => (await api(n)).POST(new Request(`http://x.test/api/${n}`, { method: 'POST', body: JSON.stringify(d), headers: token ? { authorization: `Bearer ${token}` } : {} }));
const webhook = async (cuerpo: string, firma?: string) => (await api('stripe-webhook')).POST(new Request('http://x.test/api/stripe-webhook', { method: 'POST', body: cuerpo,
  headers: { 'stripe-signature': firma ?? new Stripe('sk_test_x').webhooks.generateTestHeaderString({ payload: cuerpo, secret: 'whsec_simulado' }) } }));
const cuantos = async (t: string) => Number((await s.db.query<{ n: number }>(`select count(*) n from ${t}`)).rows[0].n);
/** Canjea el enlace del último correo a esa dirección, como haría el navegador. */
const entrar = async (email: string) => {
  const c = s.correos.filter((x) => [x.to].flat().includes(email)).at(-1)!;
  const h = c.text.match(/#c=(\w+)/)![1];
  const r = await s.auth('verify', new Request('http://x.test', { method: 'POST', body: JSON.stringify({ token_hash: h }) }));
  assert.equal(r.status, 200);
  return (await r.json()).access_token as string;
};
const aprobar = (servidas: { id: string; preguntas: { id: string; opciones: string[] }[] }, bien = true) => Object.fromEntries(servidas.preguntas.map((q) => {
  const p = BANCO.find((b) => b.id === q.id)!; const ok = q.opciones.indexOf(p.opciones[p.correcta]);
  return [q.id, bien ? ok : (ok + 1) % 4];
}));

before(async () => { s = await crearSimulador(); });
after(async () => { await s.cerrar(); });

describe('compra', () => {
  test('checkout usa el lookup_key, pide CIF y cobra por suscripción anual', async () => {
    const r = await post('checkout', { plan: 'equipo', origen: 'precios' });
    assert.equal(r.status, 200); assert.match((await r.json()).url, /^https:\/\/checkout\.stripe\.com/);
    const d = s.stripeRecibido.find((x) => x.ruta === '/v1/checkout/sessions')!.datos;
    assert.equal(d.get('line_items[0][price]'), 'price_equipo_anual');
    assert.equal(d.get('tax_id_collection[enabled]'), 'true'); assert.equal(d.get('mode'), 'subscription'); assert.equal(d.get('branding_settings[display_name]'), 'Alfabetización en IA'); assert.equal(d.get('metadata[plan]'), 'equipo');
    assert.equal(d.get('subscription_data[metadata][plan]'), 'equipo'); assert.equal(d.get('invoice_creation[enabled]'), null);
  });
  test('un plan inventado no pasa', async () => assert.equal((await post('checkout', { plan: 'gratis' })).status, 400));
  test('firma falsa: no crea nada', async () => { assert.equal((await webhook(eventoPago(), 't=1,v1=falsa')).status, 400); assert.equal(await cuantos('pedidos'), 0); });
  test('pago pendiente: espera', async () => { assert.equal((await webhook(eventoPago({ pagado: false }))).status, 200); assert.equal(await cuantos('pedidos'), 0); });
  test('si el correo falla, el reintento lo termina sin duplicar', async () => {
    s.estado.correoFalla = true; assert.equal((await webhook(eventoPago())).status, 500); s.estado.correoFalla = false;
    assert.equal(s.correos.length, 0); assert.equal((await webhook(eventoPago())).status, 200); assert.equal(s.correos.length, 1);
  });
  test('repetir el evento, o mandar otro del mismo pago, no duplica', async () => {
    await webhook(eventoPago()); await webhook(eventoPago({ evento: 'evt_2', tipo: 'checkout.session.async_payment_succeeded' }));
    for (const t of ['pedidos', 'empresas', 'licencias', 'usuarios']) assert.equal(await cuantos(t), 1, t);
    assert.equal(s.correos.length, 1);
    const p = (await s.db.query<{ importe_cent: number; iva_cent: number }>('select * from pedidos')).rows[0];
    assert.deepEqual([p.importe_cent, p.iva_cent], [19900, 4179]);
  });
});

const respuestasDe = (p: Practica) => Object.fromEntries(p.pasos.flatMap((s) => s.partes?.map((x) => [`${s.id}-${x.id}`, 'respuesta de prueba'] as const) ?? [[s.id, s.tipo === 'texto' ? 'respuesta de prueba' : s.tipo === 'casillas' ? [0] : (s.correcta ?? 0)] as const]));
describe('aula', () => {
  let admin: string, alumno: string;
  test('quien compra entra como admin con su licencia', async () => {
    admin = await entrar('gerencia@taller.test');
    const p = await (await get('perfil', '', admin)).json();
    assert.equal(p.rol, 'admin_empresa'); assert.equal(p.licencia.plazas, 10); assert.equal(p.modulos.length, MODULOS.length);
    assert.equal(p.empresa.stripe_customer_id, undefined);
  });
  test('sin sesión no hay curso', async () => { assert.equal((await get('modulo', `?slug=${MODULOS[0].slug}`)).status, 401); assert.equal((await get('modulo', `?slug=${MODULOS[0].slug}`, 'a.b.c')).status >= 400, true); });
  test('invita con itinerario y respeta las plazas', async () => {
    const r = await (await post('invitar', { emails: ['ana@taller.test'], itinerario: 'administracion' }, admin)).json();
    assert.equal(r.resultados[0].estado, 'invitada');
    const muchos = Array.from({ length: 12 }, (_, i) => `p${i}@taller.test`);
    const r2 = (await (await post('invitar', { emails: muchos, itinerario: 'general' }, admin)).json()).resultados as { estado: string }[];
    assert.equal(r2.filter((x) => x.estado === 'invitada').length, 8); assert.equal(r2.filter((x) => x.estado === 'sin_plazas').length, 4);
    alumno = await entrar('ana@taller.test');
  });
  test('el módulo 2 cambia según el puesto', async () => {
    const slug = MODULOS[1].slug;
    assert.match((await (await get('modulo', `?slug=${slug}`, alumno)).json()).titulo, /administración/);
    assert.doesNotMatch((await (await get('modulo', `?slug=${slug}`, admin)).json()).titulo, /administración/);
  });
  test('la biblioteca, con licencia y completa por puesto', async () => {
    assert.equal((await get('biblioteca', '')).status, 401);
    const b = await (await get('biblioteca', '', alumno)).json(); assert.equal(b.puesto, 'administracion');
    for (const it of ['general', 'direccion', 'comercial', 'administracion', 'atencion']) assert.ok(b.peticiones.filter((x: { puesto: string }) => x.puesto === it).length >= 5, it);
  });
  test('un alumno no administra', async () => {
    for (const n of ['empresa', 'dossier']) assert.equal((await get(n, '', alumno)).status, 403);
    assert.equal((await get('dossier', '?pieza=kit', alumno)).status, 403);
    assert.equal((await post('invitar', { emails: ['x@x.test'], itinerario: 'general' }, alumno)).status, 403);
  });
  test('cursos de herramientas: en el aula, con constancia y fuera del certificado', async () => {
    const perfil = await (await get('perfil', '', alumno)).json();
    assert.ok(perfil.cursos.some((c: { id: string }) => c.id === 'chatgpt-inicial'));
    const c = CURSOS.find((x) => x.id === 'chatgpt-inicial')!;
    assert.equal((await get('certificado', `?constancia=${c.id}`, alumno)).status, 409, 'sin terminar no hay constancia');
    for (const m of c.modulos) {
      assert.equal((await get('modulo', `?slug=${m.slug}`, alumno)).status, 200);
      for (const p of m.practicas ?? []) assert.equal((await post('practica', { modulo: m.slug, practica: p.id, enviar: true, respuestas: respuestasDe(p) }, alumno)).status, 200);
      assert.equal((await post('progreso', { modulo: m.slug }, alumno)).status, 200);
    }
    assert.equal((await get('certificado', `?constancia=${c.id}`, alumno)).status, 409, 'sin nombre no hay constancia');
    assert.equal((await get('evaluacion', '', alumno)).status, 409, 'el curso de herramientas no abre el examen');
    const yo = (await (await get('empresa', '', admin)).json()).equipo.find((x: { email: string }) => x.email === perfil.email);
    assert.equal(yo.completados, 0, 'no cuenta como módulo del curso principal'); assert.equal(yo.herramientas, c.modulos.length);
  });
  test('sin todos los módulos o sin nombre no hay examen', async () => {
    assert.equal((await get('evaluacion', '', alumno)).status, 409);
    for (const m of MODULOS) if (!practicasPara(m.slug, 'administracion').length) assert.equal((await post('progreso', { modulo: m.slug }, alumno)).status, 200);
    for (const m of MODULOS) for (const [i, p] of practicasPara(m.slug, 'administracion').entries()) {
      if (!i) assert.equal((await post('progreso', { modulo: m.slug }, alumno)).status, 409, 'sin enviar las prácticas no se termina el módulo');
      const todo = { modulo: m.slug, practica: p.id, respuestas: respuestasDe(p) };
      assert.equal((await post('practica', { ...todo, enviar: true, respuestas: {} }, alumno)).status, 400);
      assert.equal((await post('practica', { ...todo, enviar: false, respuestas: { ...todo.respuestas, colada: 'x' } }, alumno)).status, 200);
      const antes = (await (await get('modulo', `?slug=${m.slug}`, alumno)).json()).practicas[i];
      assert.deepEqual(antes.respuestas, todo.respuestas, 'guarda el borrador, y solo lo que se pregunta'); assert.equal(antes.enviada, false);
      assert.doesNotMatch(JSON.stringify(antes), /"(correcta|porque|solucion)"/, 'la solución no viaja antes de enviar');
      assert.ok((await (await post('practica', { ...todo, enviar: true }, alumno)).json()).solucion);
      assert.equal((await post('practica', { ...todo, enviar: false }, alumno)).status, 200);
      const ajena = (await (await get('modulo', `?slug=${m.slug}`, admin)).json()).practicas;
      assert.ok(ajena.every((x: { respuestas: object; enviada: boolean }) => !x.enviada && !Object.keys(x.respuestas).length), 'nadie ve lo de otra persona');
      if (i === practicasPara(m.slug, 'administracion').length - 1) assert.equal((await post('progreso', { modulo: m.slug }, alumno)).status, 200);
    }
    assert.equal((await get('empresa', '', admin)).status, 200); assert.doesNotMatch(await (await get('empresa', '', admin)).text(), /respuesta de prueba/, 'la empresa no lee las prácticas');
    assert.equal((await post('progreso', { modulo: 'inventado' }, alumno)).status, 404);
    assert.equal((await get('evaluacion', '', alumno)).status, 409);
    assert.equal((await post('perfil', { nombre: 'Ana Núñez Íñigo' }, alumno)).status, 200);
    const r = await get('certificado', '?constancia=chatgpt-inicial', alumno);
    assert.equal(r.status, 200); assert.equal(r.headers.get('content-type'), 'application/pdf');
  });
  test('suspende, repite con otras preguntas y aprueba', async () => {
    const r1 = await (await get('evaluacion', '', alumno)).json();
    assert.equal(r1.preguntas.length, 10); assert.doesNotMatch(JSON.stringify(r1), /"(correcta|porque)"/);
    const mal = await (await post('evaluacion', { id: r1.id, respuestas: aprobar(r1, false) }, alumno)).json();
    assert.equal(mal.aprobado, false); assert.equal(mal.codigo, null);
    assert.equal((await post('evaluacion', { id: r1.id, respuestas: aprobar(r1) }, alumno)).status, 409, 'un intento no se corrige dos veces');
    const r2 = await (await get('evaluacion', '', alumno)).json();
    assert.equal(r2.preguntas.some((q: { id: string }) => r1.preguntas.some((x: { id: string }) => x.id === q.id)), false);
    assert.equal((await post('evaluacion', { id: r2.id, respuestas: aprobar(r2) }, admin)).status, 409, 'no vale el intento de otra persona');
    const ok = await (await post('evaluacion', { id: r2.id, respuestas: aprobar(r2) }, alumno)).json();
    assert.equal(ok.nota, 100); assert.match(ok.codigo, /^ALF-/);
    assert.equal((await post('perfil', { nombre: 'Otra Persona' }, alumno)).status, 409);
  });
  test('certificado: PDF para quien toca y verificación pública', async () => {
    const codigo = (await (await get('perfil', '', alumno)).json()).certificado.codigo;
    for (const t of [alumno, admin]) { const r = await get('certificado', `?codigo=${codigo}`, t); assert.equal(r.headers.get('content-type'), 'application/pdf'); assert.equal(Buffer.from(await r.arrayBuffer()).subarray(0, 5).toString(), '%PDF-'); }
    assert.equal((await get('certificado', `?codigo=${codigo}`)).status, 401);
    const v = await (await get('certificado', `?codigo=${codigo.toLowerCase()}&verificar=1`)).json();
    assert.equal(v.nombre, 'Ana Núñez Íñigo'); assert.equal(v.horas, 3.25); assert.equal(v.usuario_id, undefined); assert.equal(v.email, undefined);
    assert.equal((await get('certificado', '?codigo=ALF-AAAAA-AAAAA&verificar=1')).status, 404);
  });
  test('dossier: pide los datos antes y luego sale', async () => {
    assert.equal((await get('dossier', '', admin)).status, 409);
    assert.equal((await get('dossier', '?pieza=kit', admin)).headers.get('content-type'), 'application/pdf'); // el kit sale también sin datos
    assert.equal((await post('empresa', { sector: 'Taller mecánico', responsable: 'Gerencia', herramientas: [{ nombre: 'ChatGPT 🤖', uso: 'Redactar correos', datos: false }] }, admin)).status, 200);
    assert.equal((await get('dossier', '', admin)).headers.get('content-type'), 'application/pdf');
    assert.equal((await get('dossier', '?pieza=kit', admin)).headers.get('content-type'), 'application/pdf');
  });
  test('portal de facturas solo para quien administra', async () => { assert.equal((await post('portal', {}, alumno)).status, 403); assert.match((await (await post('portal', {}, admin)).json()).url, /billing/); });
  test('con la licencia caducada se cierra el curso y siguen los certificados', async () => {
    await s.db.exec("update licencias set fin = now() - interval '1 day'");
    assert.equal((await get('modulo', `?slug=${MODULOS[0].slug}`, alumno)).status, 402);
    const codigo = (await (await get('perfil', '', alumno)).json()).certificado.codigo;
    assert.equal((await get('certificado', `?codigo=${codigo}&verificar=1`)).status, 200);
    await s.db.exec("update licencias set fin = now() + interval '1 month'");
  });
});

describe('casos de compra', () => {
  test('renovar empalma con la licencia vigente y ampliar empieza hoy', async () => {
    await webhook(eventoPago({ sesion: 'cs_renueva', evento: 'evt_r' })); await webhook(eventoPago({ sesion: 'cs_amplia', evento: 'evt_a', plan: 'empresa' }));
    const l = (await s.db.query<{ plazas: number; futura: boolean }>('select plazas, inicio > now() as futura from licencias order by pedido_id is null, plazas, futura')).rows;
    assert.deepEqual(l, [{ plazas: 10, futura: false }, { plazas: 10, futura: true }, { plazas: 50, futura: false }]);
    assert.equal(await cuantos('empresas'), 1);
  });
  test('un alumno que compra no se queda con la empresa de otro', async () => {
    const n = s.correos.length;
    await webhook(eventoPago({ sesion: 'cs_otro', evento: 'evt_o', email: 'ana@taller.test', empresa: 'Ana, S. L.' }));
    const u = (await s.db.query<{ rol: string }>("select rol from usuarios where email = 'ana@taller.test'")).rows[0];
    assert.equal(u.rol, 'alumno'); assert.deepEqual([s.correos[n].to].flat(), ['dueno@aeia.test']);
  });
  test('comisión del 10 % para un partner activo', async () => {
    await s.db.exec("insert into partners (nombre, email, codigo, estado) values ('Asesoría', 'a@a.test', 'ASE-1', 'activo')");
    await webhook(eventoPago({ sesion: 'cs_ref', evento: 'evt_ref', email: 'nueva@empresa.test', ref: 'ASE-1' }));
    assert.equal((await s.db.query<{ comision_cent: number }>('select comision_cent from referidos')).rows[0].comision_cent, 1990, '10 % de lo pagado sin IVA');
  });
});

describe('suscripción', () => {
  const fin = async () => (await s.db.query<{ fin: string }>("select max(l.fin)::text fin from licencias l join empresas e on e.id = l.empresa_id where e.stripe_customer_id = 'cus_1'")).rows[0].fin;
  const renovacion = async () => (await s.db.query<{ renovacion: string }>("select renovacion from empresas where stripe_customer_id = 'cus_1' order by creada limit 1")).rows[0].renovacion;
  test('la primera compra deja la suscripción en renovación automática', async () => assert.equal(await renovacion(), 'automatica'));
  test('la primera factura no duplica la licencia: ya la dio de alta el checkout', async () => {
    const n = await cuantos('licencias');
    assert.equal((await webhook(eventoFactura({ factura: 'in_0', evento: 'evt_in0', motivo: 'subscription_create' }))).status, 200);
    assert.equal(await cuantos('licencias'), n);
  });
  test('cada año pagado alarga la licencia 12 meses, una sola vez aunque Stripe repita', async () => {
    const antes = await fin(), n = s.correos.length;
    await webhook(eventoFactura({ factura: 'in_1', evento: 'evt_in1' })); await webhook(eventoFactura({ factura: 'in_1', evento: 'evt_in1' }));
    const despues = await fin();
    assert.equal(new Date(despues).getTime() - new Date(antes).getTime() > 360 * 864e5, true);
    assert.equal(s.correos.length, n + 1); assert.match(s.correos.at(-1)!.subject, /se ha renovado/);
    const p = (await s.db.query<{ origen: string; importe_cent: number }>("select origen, importe_cent from pedidos where stripe_session_id = 'in_1'")).rows[0];
    assert.deepEqual(p, { origen: 'renovacion', importe_cent: 19900 });
  });
  test('la renovación se reconoce también con la versión de API antigua del endpoint', async () => {
    const viejo = JSON.parse(eventoFactura({ factura: 'in_v', evento: 'evt_v' }));
    const f = viejo.data.object; f.subscription_details = f.parent.subscription_details; delete f.parent; f.subscription = 'sub_1';
    const n = await cuantos('licencias'); await webhook(JSON.stringify(viejo)); assert.equal(await cuantos('licencias'), n + 1);
  });
  test('la renovación no paga comisión de partner', async () => {
    const n = await cuantos('referidos'); await webhook(eventoFactura({ factura: 'in_2', evento: 'evt_in2' })); assert.equal(await cuantos('referidos'), n);
  });
  test('cancelar desde Stripe se ve en el panel y el acceso sigue', async () => {
    await webhook(eventoSuscripcion({ evento: 'evt_c', cancelar: true })); assert.equal(await renovacion(), 'cancelada');
    await webhook(eventoSuscripcion({ evento: 'evt_c2' })); assert.equal(await renovacion(), 'automatica');
    await webhook(eventoSuscripcion({ evento: 'evt_d', tipo: 'customer.subscription.deleted' })); assert.equal(await renovacion(), 'cancelada');
  });
  test('al terminar en su fecha no se toca la licencia; cancelada antes (devolución), el acceso se corta', async () => {
    const vigentes = async () => Number((await s.db.query<{ n: number }>("select count(*) n from licencias l join empresas e on e.id = l.empresa_id where e.stripe_customer_id = 'cus_1' and l.fin > now()")).rows[0].n);
    const ahora = Math.floor(Date.now() / 1000), antes = await vigentes();
    await webhook(eventoSuscripcion({ evento: 'evt_fin', tipo: 'customer.subscription.deleted', terminada: ahora, finPeriodo: ahora }));
    assert.equal(await vigentes(), antes);
    await webhook(eventoSuscripcion({ evento: 'evt_dev', tipo: 'customer.subscription.deleted', terminada: ahora - 60 }));
    assert.equal(await vigentes(), 0);
    await s.db.exec("update licencias set fin = now() + interval '1 year'");
  });
  test('un cobro fallido avisa al propietario, sin tocar la licencia', async () => {
    const n = await cuantos('licencias');
    await webhook(eventoFactura({ factura: 'in_f', evento: 'evt_f', tipo: 'invoice.payment_failed' }));
    assert.equal(await cuantos('licencias'), n); assert.deepEqual([s.correos.at(-1)!.to].flat(), ['dueno@aeia.test']);
  });
  test('una renovación de un cliente desconocido avisa al propietario', async () => {
    await webhook(eventoFactura({ factura: 'in_x', evento: 'evt_x', cliente: 'cus_otro' }));
    assert.match(s.correos.at(-1)!.subject, /sin empresa/);
  });
});

describe('formularios', () => {
  const r = { plantilla: '1-10', sector: 'salud', herramientas: ['chat'], cuentas: 'personales', datos: 'si', personas: 'no', formacion: 'nadie', politica: 'no', revision: 'aveces' };
  test('diagnóstico con correo: guarda el lead y envía el PDF', async () => {
    assert.equal((await post('diagnostico', { respuestas: r, email: 'lead@x.test', comercial: false })).status, 200);
    const c = s.correos.at(-1)!; assert.equal(c.attachments?.[0].filename, 'diagnostico-ia.pdf');
    const l = (await s.db.query<{ consentimiento_comercial: boolean }>("select * from leads where email = 'lead@x.test'")).rows; assert.equal(l.length, 1); assert.equal(l[0].consentimiento_comercial, false);
  });
  test('campo trampa y límite de envíos', async () => {
    const n = await cuantos('leads'); await post('diagnostico', { respuestas: r, email: 'bot@x.test', web: 'spam' }); assert.equal(await cuantos('leads'), n);
    let ultimo = 200; for (let i = 0; i < 6; i++) ultimo = (await post('diagnostico', { respuestas: r, email: 'lead@x.test' })).status; assert.equal(ultimo, 429);
  });
  test('acceso responde igual exista o no el correo', async () => {
    const n = s.correos.length;
    const a = await post('acceso', { email: 'nadie@x.test' }); assert.equal(s.correos.length, n);
    const b = await post('acceso', { email: 'ANA@taller.test' }); assert.equal(s.correos.length, n + 1);
    assert.deepEqual([a.status, await a.text()], [b.status, await b.text()]);
  });
  test('negocio: solo cifras, y con su clave', async () => {
    assert.equal((await get('negocio')).status, 401);
    const d = await (await get('negocio', '', 'lectura-prueba')).text(); assert.doesNotMatch(d, /@|Taller|Ana/); assert.ok(JSON.parse(d).certificados === 1);
  });
});

describe('seguridad de la base de datos', () => {
  const como = async (rol: string, uid: string | null, sql: string) => s.db.transaction(async (t) => { await t.exec(`set local role ${rol}`); await t.query("select set_config('request.jwt.claim.sub', $1, true)", [uid ?? '']); return (await t.query(sql)).rows; });
  const id = async (e: string) => (await s.db.query<{ id: string }>('select id from usuarios where email = $1', [e])).rows[0].id;
  test('anónimo no lee ni ejecuta nada', async () => {
    for (const t of ['empresas', 'usuarios', 'leads', 'certificados', 'practicas']) await assert.rejects(como('anon', null, `select * from ${t}`));
    await assert.rejects(como('anon', null, 'select cifras_negocio()'));
  });
  test('cada cual ve lo suyo', async () => {
    const ana = await id('ana@taller.test'), jefa = await id('gerencia@taller.test');
    assert.equal((await como('authenticated', ana, 'select * from usuarios')).length, 1);
    assert.equal((await como('authenticated', jefa, 'select * from usuarios')).length, 10);
    assert.equal((await como('authenticated', jefa, 'select * from empresas')).length, 1);
    for (const u of [ana, jefa]) for (const t of ['leads', 'partners', 'evaluaciones', 'borradores']) assert.equal((await como('authenticated', u, `select * from ${t}`)).length, 0, t);
    assert.ok((await como('authenticated', ana, 'select * from practicas')).length >= 2); assert.equal((await como('authenticated', jefa, 'select * from practicas')).length, 0, 'quien administra no lee lo que escribe su equipo');
    await assert.rejects(como('authenticated', ana, "update usuarios set rol = 'owner'"));
    await assert.rejects(como('authenticated', ana, `select perfil('${jefa}')`));
  });
});

describe('afiliados', () => {
  const solicitud = { accion: 'solicitud', nombre: 'Asesoría Pérez', email: 'Perez@asesoria.test', actividad: 'Asesoría laboral', codigo: 'perez', acepto: true };
  const referidos = async () => (await s.db.query<{ comision_cent: number; anulado: string | null; pagado: string | null }>("select r.* from referidos r join partners p on p.id = r.partner_id where p.codigo = 'PEREZ' order by r.creado")).rows;
  let propietario: string, afiliado: string, idAfiliado: string;
  test('la solicitud queda pendiente, avisa al propietario y no se repite', async () => {
    assert.equal((await post('afiliados', solicitud)).status, 200);
    assert.deepEqual([s.correos.at(-1)!.to].flat(), ['dueno@aeia.test']);
    assert.equal((await post('afiliados', solicitud)).status, 409);
    assert.equal((await post('afiliados', { ...solicitud, acepto: false, email: 'otro@x.test' })).status, 400);
    const n = await cuantos('partners'); await post('afiliados', { ...solicitud, email: 'bot@x.test', trampa: 'spam' }); assert.equal(await cuantos('partners'), n);
  });
  test('el panel del propietario es solo para el propietario', async () => {
    await post('acceso', { email: 'ana@taller.test' });
    assert.equal((await get('admin-afiliados', '', await entrar('ana@taller.test'))).status, 403);
    await s.db.exec("insert into auth.users values ('00000000-0000-0000-0000-0000000000aa', 'dueno@aeia.test'); insert into usuarios (id, email, rol) values ('00000000-0000-0000-0000-0000000000aa', 'dueno@aeia.test', 'owner')");
    await post('acceso', { email: 'dueno@aeia.test' }); propietario = await entrar('dueno@aeia.test');
    const d = await (await get('admin-afiliados', '', propietario)).json();
    assert.equal(d.solicitudes.length, 1); idAfiliado = d.solicitudes[0].id; assert.equal(d.solicitudes[0].codigo_propuesto, 'PEREZ');
  });
  test('aprobar crea el cupón del 10 % (una vez, solo planes) y el código, y manda el acceso', async () => {
    const r = await post('admin-afiliados', { accion: 'aprobar', id: idAfiliado, codigo: 'perez' }, propietario);
    assert.equal(r.status, 200);
    const cupon = s.stripeRecibido.find((x) => x.ruta === '/v1/coupons' )!.datos;
    assert.deepEqual([cupon.get('percent_off'), cupon.get('duration'), cupon.get('applies_to[products][0]')], ['10', 'once', 'prod_planes']);
    const promo = s.stripeRecibido.filter((x) => x.ruta === '/v1/promotion_codes').at(-1)!.datos;
    assert.deepEqual([promo.get('code'), promo.get('promotion[coupon]')], ['PEREZ', 'afiliados-10']);
    const c = s.correos.at(-1)!; assert.deepEqual([c.to].flat(), ['perez@asesoria.test']); assert.match(c.text, /PEREZ/); assert.match(c.text, /\?cupon=PEREZ/); assert.match(c.text, /&d=\/afiliados\/panel/);
    assert.equal((await post('admin-afiliados', { accion: 'aprobar', id: idAfiliado, codigo: 'PEREZ' }, propietario)).status, 409);
  });
  test('el enlace del afiliado aplica su cupón en el pago; uno inexistente se ignora', async () => {
    const n = s.stripeRecibido.length;
    await post('checkout', { plan: 'empresa', cupon: 'perez' });
    let d = s.stripeRecibido.slice(n).find((x) => x.ruta === '/v1/checkout/sessions')!.datos;
    assert.equal(d.get('discounts[0][promotion_code]'), 'promo_1'); assert.equal(d.get('allow_promotion_codes'), null); assert.equal(d.get('metadata[ref]'), 'PEREZ');
    const m = s.stripeRecibido.length;
    await post('checkout', { plan: 'empresa', cupon: 'NOEXISTE' });
    d = s.stripeRecibido.slice(m).find((x) => x.ruta === '/v1/checkout/sessions')!.datos;
    assert.equal(d.get('allow_promotion_codes'), 'true'); assert.equal(d.get('metadata[ref]'), null);
  });
  test('la web comprueba el cupón antes de pagar para avisar del descuento, sin datos del afiliado', async () => {
    assert.deepEqual(await (await get('afiliados', '?cupon=perez')).json(), { valido: true, codigo: 'PEREZ', pct: 10 });
    assert.deepEqual(await (await get('afiliados', '?cupon=NOEXISTE')).json(), { valido: false });
    assert.deepEqual(await (await get('afiliados', '?cupon=<x>')).json(), { valido: false });
  });
  test('la venta con cupón da al afiliado el 10 % de lo pagado sin IVA, con o sin enlace', async () => {
    await webhook(eventoPago({ sesion: 'cs_af1', evento: 'evt_af1', email: 'jefe@clinica.test', empresa: 'Clínica Sol', cliente: 'cus_af1', ref: 'PEREZ', total: 21671, iva: 3761, descuento: 1990 }));
    s.estado.codigoTecleado = 'PEREZ';
    await webhook(eventoPago({ sesion: 'cs_af2', evento: 'evt_af2', email: 'jefe@tienda.test', empresa: 'Tienda Luna', cliente: 'cus_af2', total: 21671, iva: 3761, descuento: 1990 }));
    await webhook(eventoPago({ sesion: 'cs_af3', evento: 'evt_af3', email: 'jefe@bar.test', empresa: 'Bar Sin Cupón', cliente: 'cus_af3' }));
    assert.deepEqual((await referidos()).map((r) => r.comision_cent), [1791, 1791]);
  });
  test('el afiliado ve sus ventas con el nombre de la empresa, sin correos', async () => {
    afiliado = await entrar('perez@asesoria.test');
    const t = await (await get('afiliados', '', afiliado)).text(); const d = JSON.parse(t);
    assert.equal(d.codigo, 'PEREZ'); assert.equal(d.ventas.length, 2); assert.deepEqual(d.ventas.map((v: { estado: string }) => v.estado), ['pendiente', 'pendiente']);
    assert.ok(t.includes('Clínica Sol')); assert.doesNotMatch(t, /@/);
    assert.equal((await get('afiliados', '', await entrar('jefe@bar.test').catch(() => propietario))).status, 403);
    assert.equal((await get('afiliados')).status, 401);
  });
  test('el afiliado guarda su beneficiario e IBAN; él lo ve abreviado y el propietario entero', async () => {
    // IBAN de ejemplo con dígito de control válido; no es de nadie.
    const bueno = 'ES91 2100 0418 4502 0005 1332';
    assert.equal((await post('afiliados', { accion: 'cobro', beneficiario: 'Asesoría Pérez SL', iban: bueno })).status, 401);
    assert.equal((await post('afiliados', { accion: 'cobro', beneficiario: 'Asesoría Pérez SL', iban: 'ES91 2100 0418 4502 0005 1333' }, afiliado)).status, 400);
    assert.equal((await post('afiliados', { accion: 'cobro', beneficiario: 'Asesoría Pérez SL', iban: 'ES12 3456' }, afiliado)).status, 400);
    assert.deepEqual(await (await post('afiliados', { accion: 'cobro', beneficiario: 'Asesoría Pérez SL', iban: bueno.toLowerCase() }, afiliado)).json(), { ok: true, iban_final: '1332' });
    const t = await (await get('afiliados', '', afiliado)).text();
    assert.match(t, /"iban_final":"1332"/); assert.doesNotMatch(t, /ES9121000418/);
    const a = (await (await get('admin-afiliados', '', propietario)).json()).afiliados.find((x: { codigo: string }) => x.codigo === 'PEREZ');
    assert.deepEqual([a.beneficiario, a.iban], ['Asesoría Pérez SL', 'ES9121000418450200051332']);
    assert.equal((await post('afiliados', { accion: 'cobro', beneficiario: 'Taller', iban: bueno }, propietario)).status, 403);
  });
  test('pedir el enlace del panel responde igual sea o no afiliado', async () => {
    const n = s.correos.length;
    const a = await post('afiliados', { accion: 'acceso', email: 'nadie@x.test' }); assert.equal(s.correos.length, n);
    const b = await post('afiliados', { accion: 'acceso', email: 'perez@asesoria.test' }); assert.equal(s.correos.length, n + 1);
    assert.deepEqual([a.status, await a.text()], [b.status, await b.text()]);
  });
  test('una devolución completa anula su comisión', async () => {
    await webhook(JSON.stringify({ id: 'evt_reembolso', object: 'event', type: 'charge.refunded', data: { object: { id: 'ch_1', object: 'charge', customer: 'cus_af2', refunded: true } } }));
    assert.deepEqual((await referidos()).map((r) => !!r.anulado), [false, true]);
  });
  test('pasados 14 días la comisión queda a pagar y el propietario la marca pagada', async () => {
    let a = (await (await get('admin-afiliados', '', propietario)).json()).afiliados.find((x: { codigo: string }) => x.codigo === 'PEREZ');
    assert.deepEqual([a.pendiente_cent, a.a_pagar_cent], [1791, 0]);
    await s.db.exec("update referidos set creado = now() - interval '15 days' where partner_id = (select id from partners where codigo = 'PEREZ')");
    a = (await (await get('admin-afiliados', '', propietario)).json()).afiliados.find((x: { codigo: string }) => x.codigo === 'PEREZ');
    assert.deepEqual([a.pendiente_cent, a.a_pagar_cent], [0, 1791]);
    assert.deepEqual(await (await post('admin-afiliados', { accion: 'pagado', id: idAfiliado }, propietario)).json(), { comisiones: 1, importe_cent: 1791 });
    const d = await (await get('afiliados', '', afiliado)).json();
    assert.deepEqual(d.ventas.map((v: { estado: string }) => v.estado).sort(), ['anulada', 'pagada']);
  });
  test('la baja desactiva el código en Stripe y cierra el panel', async () => {
    assert.equal((await post('admin-afiliados', { accion: 'baja', id: idAfiliado }, propietario)).status, 200);
    assert.equal(s.promos.get('promo_1')!.active, false);
    assert.equal((await get('afiliados', '', afiliado)).status, 403);
  });
});

describe('lógica', () => {
  test('examen: 10 preguntas, todos los módulos y nota de corte', () => {
    for (let i = 0; i < 50; i++) { const q = elegirPreguntas([]); assert.equal(new Set(q.map((x) => x.id)).size, 10); assert.equal(new Set(q.map((x) => BANCO.find((b) => b.id === x.id)!.modulo)).size, MODULOS.length); }
    const q = elegirPreguntas([]), r = Object.fromEntries(q.map((x) => [x.id, x.orden.indexOf(0)]));
    assert.equal(corregir(q, r).nota, 100);
    q.slice(0, 3).forEach((x) => { r[x.id] = x.orden.indexOf(1); }); assert.equal(corregir(q, r).aprobado, true);
    r[q[3].id] = q[3].orden.indexOf(1); assert.equal(corregir(q, r).aprobado, false);
  });
  test('diagnóstico: extremos y tamaño', () => {
    const bien = { plantilla: '251', sector: 'salud', herramientas: ['copilot'], cuentas: 'empresa', datos: 'no', personas: 'no', formacion: 'todos', politica: 'si', revision: 'siempre' };
    const b = calcular(bien); assert.equal(b.nivel, 'bajo'); assert.equal(b.faltas.length, 0); assert.equal(b.plan, null);
    assert.equal(calcular({ ...bien, plantilla: '11-50', datos: 'si', formacion: 'nadie', politica: 'no' }).nivel, 'alto');
  });
});

describe('licencia con cursos concretos', () => {
  test('una licencia de cortesía solo abre los cursos que lista', async () => {
    const id = '00000000-0000-4000-8000-00000000c0de', email = 'cortesia@aeia.test';
    await s.db.exec(`insert into auth.users values ('${id}', '${email}');
      with e as (insert into empresas (razon_social) values ('Cortesía') returning id),
        u as (insert into usuarios (id, email, empresa_id, rol) select '${id}', '${email}', id, 'admin_empresa' from e)
      insert into licencias (empresa_id, plan, plazas, fin, cursos) select id, 'equipo', 1, '2999-12-31', array['alfabetizacion', 'ciberseguridad-inicial'] from e`);
    assert.equal((await post('acceso', { email })).status, 200);
    const t = await entrar(email);
    const perfil = await (await get('perfil', '', t)).json();
    assert.deepEqual(perfil.cursos.map((c: { id: string }) => c.id), ['ciberseguridad-inicial']);
    const ciber = CURSOS.find((c) => c.id === 'ciberseguridad-inicial')!, chatgpt = CURSOS.find((c) => c.id === 'chatgpt-inicial')!;
    assert.equal((await get('modulo', `?slug=${MODULOS[0].slug}`, t)).status, 200);
    assert.equal((await get('modulo', `?slug=${ciber.modulos[0].slug}`, t)).status, 200);
    assert.equal((await get('modulo', `?slug=${chatgpt.modulos[0].slug}`, t)).status, 403);
    assert.equal((await post('progreso', { modulo: chatgpt.modulos[0].slug }, t)).status, 403);
  });
});
