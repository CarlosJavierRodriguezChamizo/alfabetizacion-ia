import { getCollection } from 'astro:content';
/** Artículos ya publicados, del más nuevo al más antiguo. */
export async function publicados() {
  const hoy = new Date();
  return (await getCollection('blog', (a) => !a.data.draft && a.data.pubDate <= hoy)).sort((a, b) => +b.data.pubDate - +a.data.pubDate);
}
export const xml = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
