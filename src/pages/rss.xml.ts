import { MARCA, SITE } from '../consts';
import { publicados, xml } from '../lib/blog';
export async function GET() {
  const items = (await publicados()).map((a) => `<item><title>${xml(a.data.title)}</title><link>${SITE}/blog/${a.id}</link><guid>${SITE}/blog/${a.id}</guid><pubDate>${a.data.pubDate.toUTCString()}</pubDate><description>${xml(a.data.description)}</description></item>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Blog de ${MARCA}</title><link>${SITE}/blog</link><description>IA para pymes, explicada con ejemplos</description><language>es-ES</language><atom:link href="${SITE}/rss.xml" rel="self" type="application/rss+xml" />\n${items}\n</channel></rss>\n`, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
