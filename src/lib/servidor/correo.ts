import { Resend } from 'resend';
import { env } from './http.js';
import { CORREO, MARCA, SITE } from '../../consts.js';

export interface Correo { para: string; asunto: string; parrafos: string[]; boton?: { texto: string; url: string }; imagen?: { url: string; alt: string; ancho: number; alto: number }; compartir?: { titulo: string; texto: string; enlaces: { nombre: string; url: string; icono: string }[] }; adjunto?: { nombre: string; bytes: Uint8Array }; clave?: string }

const escapar = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

export async function enviar({ para, asunto, parrafos, boton, imagen, compartir, adjunto, clave }: Correo) {
  const html = `<!doctype html><html lang="es"><body style="margin:0;background:#FFFFFF;color:#14213A;font:17px/1.6 'Atkinson Hyperlegible Next',Verdana,sans-serif">
<div style="max-width:560px;margin:0 auto;padding:32px 24px"><p style="font-size:22px;font-weight:700;color:#14213A;margin:0 0 24px"><img src="${SITE}/icono-192.png" alt="" width="44" height="44" style="vertical-align:middle;margin-right:10px">${MARCA}</p>
${imagen ? `<p style="margin:0 0 24px"><img src="${escapar(imagen.url)}" alt="${escapar(imagen.alt)}" width="${imagen.ancho}" height="${imagen.alto}" style="display:block;width:100%;max-width:${imagen.ancho}px;height:auto;border-radius:6px"></p>` : ''}
${parrafos.map((p) => `<p style="margin:0 0 16px">${escapar(p)}</p>`).join('\n')}
${boton ? `<p style="margin:24px 0"><a href="${escapar(boton.url)}" style="display:inline-block;background:#1B4F9C;color:#FFFFFF;padding:14px 22px;border-radius:6px;text-decoration:none;font-weight:700">${escapar(boton.texto)}</a></p>` : ''}
${compartir ? `<div style="margin:32px 0 0;padding:20px;border:1px solid #C5D0DD;border-radius:6px"><p style="margin:0 0 4px;font-size:20px;font-weight:700;line-height:1.3">${escapar(compartir.titulo)}</p><p style="margin:0 0 16px">${escapar(compartir.texto)}</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;border-spacing:0 8px;width:100%"><tr>${compartir.enlaces.map((e, i) => `${i === 2 ? '</tr><tr>' : ''}<td style="width:50%;padding:0 ${i % 2 ? '0 0 4px' : '4px 0 0'}"><a href="${escapar(e.url)}" style="display:block;padding:11px 8px;border:1px solid #C5D0DD;border-radius:6px;color:#14213A;font-weight:700;text-decoration:none;text-align:center;white-space:nowrap"><img src="${escapar(e.icono)}" alt="" width="22" height="22" style="vertical-align:middle;margin-right:8px;border:0">${escapar(e.nombre)}</a></td>`).join('')}</tr></table></div>` : ''}
<p style="margin:32px 0 0;padding-top:16px;border-top:1px solid #C5D0DD;color:#4B5768;font-size:15px">¿Dudas? Escribe a ${CORREO}.</p></div></body></html>`;
  const text = [...parrafos, ...(boton ? [`${boton.texto}: ${boton.url}`] : []), ...(compartir ? [`${compartir.titulo} ${compartir.texto}`, ...compartir.enlaces.map((e) => `${e.nombre}: ${e.url}`)] : []), `¿Dudas? Escribe a ${CORREO}.`].join('\n\n');
  const { error } = await new Resend(env('RESEND_API_KEY')).emails.send(
    { from: env('MAIL_FROM'), to: para, replyTo: CORREO, subject: asunto, html, text,
      attachments: adjunto ? [{ filename: adjunto.nombre, content: Buffer.from(adjunto.bytes) }] : undefined },
    clave ? { idempotencyKey: clave } : undefined,
  );
  if (error) throw new Error(`correo: ${error.name}`);
}
