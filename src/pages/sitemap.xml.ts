import { SITE } from '../consts';
import { PAGINAS_FIJAS } from '../data/paginas';
import { publicados, xml } from '../lib/blog';
const dia = (f: Date) => f.toISOString().slice(0, 10);
export async function GET() {
  const arts = await publicados();
  const urls = [
    ...PAGINAS_FIJAS.map((p) => ({ ruta: p.ruta, fecha: p.fecha, imagenes: (p.imagenes ?? []).map((n) => `/ilustraciones/cartel/${n}-1120.webp`) })),
    ...(arts.length ? [{ ruta: '/blog', fecha: dia(arts[0].data.pubDate), imagenes: [] as string[] }] : []),
    ...arts.map((a) => ({ ruta: `/blog/${a.id}`, fecha: dia(a.data.updatedDate ?? a.data.pubDate), imagenes: a.data.heroImage ? [a.data.heroImage] : [] })),
  ];
  const cuerpo = urls.map((u) => `<url><loc>${xml(SITE + u.ruta)}</loc><lastmod>${u.fecha}</lastmod>${u.imagenes.map((i) => `<image:image><image:loc>${xml(SITE + i)}</image:loc></image:image>`).join('')}</url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${cuerpo}\n</urlset>\n`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
