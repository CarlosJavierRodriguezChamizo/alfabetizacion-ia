import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const url = z.string().url();
const blog = defineCollection({
  loader: glob({ pattern: '**/[!_]*.mdx', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(), seoTitle: z.string().max(60), description: z.string().min(130).max(160),
    pubDate: z.coerce.date(), updatedDate: z.coerce.date().optional(),
    silo: z.enum(['IA en la pyme', 'Reglamento de IA y cumplimiento', 'Datos, riesgos y seguridad', 'Formación y cultura de IA']),
    keyword: z.string(), cta: z.enum(['diagnostico', 'plantilla', 'precios', 'partners']),
    heroImage: z.string().startsWith('/blog/').optional(), heroImageAlt: z.string().optional(),
    fuentes: z.array(url).min(1), revisadoPor: z.string(), faq: z.array(z.object({ q: z.string(), a: z.string() })).min(4).max(6),
    draft: z.boolean().default(false), aiTextGenerated: z.boolean().default(true), aiImageGenerated: z.boolean().default(true),
  }).refine((d) => !d.heroImage || d.heroImageAlt, 'heroImage necesita heroImageAlt'),
});
/** Solo tipado. El texto del curso no se publica: lo sirve /api/modulo a quien tiene licencia. */
const curso = defineCollection({
  loader: glob({ pattern: '*/[0-9]*.mdx', base: './src/content/curso' }),
  schema: z.object({ titulo: z.string(), duracion_min: z.number().int(), objetivos: z.array(z.string()), fuentes: z.array(url), version: z.string() }),
});
export const collections = { blog, curso };
