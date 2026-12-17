import { Resend } from 'resend';
import { env } from './http.js';
import { CORREO, MARCA, SITE } from '../../consts.js';

export interface Correo { para: string; asunto: string; parrafos: string[]; boton?: { texto: string; url: string }; imagen?: { url: string; alt: string; ancho: number; alto: number }; adjunto?: { nombre: string; bytes: Uint8Array }; clave?: string }

const escapar = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

export async function enviar({ para, asunto, parrafos, boton, imagen, adjunto, clave }: Correo) {
  const html = `<!doctype html><html lang="es"><body style="margin:0;background:#FFFFFF;color:#14213A;font:17px/1.6 'Atkinson Hyperlegible Next',Verdana,sans-serif">
<div style="max-width:560px;margin:0 auto;padding:32px 24px"><p style="font-size:22px;font-weight:700;color:#14213A;margin:0 0 24px"><img src="${SITE}/icono-192.png" alt="" width="44" height="44" style="vertical-align:middle;margin-right:10px">${MARCA}</p>
${imagen ? `<p style="margin:0 0 24px"><img src="${escapar(imagen.url)}" alt="${escapar(imagen.alt)}" width="${imagen.ancho}" height="${imagen.alto}" style="display:block;width:100%;max-width:${imagen.ancho}px;height:auto;border-radius:6px"></p>` : ''}
${parrafos.map((p) => `<p style="margin:0 0 16px">${escapar(p)}</p>`).join('\n')}
${boton ? `<p style="margin:24px 0"><a href="${escapar(boton.url)}" style="display:inline-block;background:#1B4F9C;color:#FFFFFF;padding:14px 22px;border-radius:6px;text-decoration:none;font-weight:700">${escapar(boton.texto)}</a></p>` : ''}
<p style="margin:32px 0 0;padding-top:16px;border-top:1px solid #C5D0DD;color:#4B5768;font-size:15px">¿Dudas? Escribe a ${CORREO}.</p></div></body></html>`;
  const text = [...parrafos, ...(boton ? [`${boton.texto}: ${boton.url}`] : []), `¿Dudas? Escribe a ${CORREO}.`].join('\n\n');
  const { error } = await new Resend(env('RESEND_API_KEY')).emails.send(
    { from: env('MAIL_FROM'), to: para, replyTo: CORREO, subject: asunto, html, text,
      attachments: adjunto ? [{ filename: adjunto.nombre, content: Buffer.from(adjunto.bytes) }] : undefined },
    clave ? { idempotencyKey: clave } : undefined,
  );
  if (error) throw new Error(`correo: ${error.name}`);
}
