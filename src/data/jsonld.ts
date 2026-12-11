import { HORAS_CURSO, PLANES, SITE } from '../consts';
import precios from '../generado/precios.json';
import { FAQ, type ClaveFaq } from './faq';

const ofertas = PLANES.map((p) => ({ '@type': 'Offer', name: p.nombre, description: p.tamano, price: ((precios as Record<string, number>)[p.lookupKey] / 100).toFixed(2), priceCurrency: 'EUR',
  priceSpecification: { '@type': 'UnitPriceSpecification', price: ((precios as Record<string, number>)[p.lookupKey] / 100).toFixed(2), priceCurrency: 'EUR', valueAddedTaxIncluded: false }, availability: 'https://schema.org/InStock', url: `${SITE}/precios` }));
export const faqLd = (claves: ClaveFaq[]) => ({ '@type': 'FAQPage', mainEntity: claves.map((k) => ({ '@type': 'Question', name: FAQ[k].q, acceptedAnswer: { '@type': 'Answer', text: FAQ[k].a } })) });
export const migasLd = (pasos: [string, string][]) => ({ '@type': 'BreadcrumbList', itemListElement: [['Inicio', '/'], ...pasos].map(([name, r], i) => ({ '@type': 'ListItem', position: i + 1, name, item: new URL(r, SITE).href })) });
export const cursoLd = { '@type': 'Course', '@id': `${SITE}/curso#curso`, name: 'Curso de IA para empresas', alternateName: 'Curso de alfabetización en IA para pymes', image: `${SITE}/ilustraciones/cartel/equipo-1120.webp`, description: 'Curso en línea por puestos para que el equipo de una pyme use la IA con criterio y la empresa documente el artículo 4 del Reglamento (UE) 2024/1689.', url: `${SITE}/curso`, inLanguage: 'es-ES', provider: { '@id': `${SITE}/#org` }, offers: ofertas.map((o) => ({ ...o, category: 'Paid' })),
  hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'Online', courseWorkload: `PT${Math.floor(HORAS_CURSO)}H${(HORAS_CURSO % 1) * 60}M` } };
export const productoLd = { '@type': 'Product', '@id': `${SITE}/precios#producto`, name: 'Alfabeta: curso de alfabetización en IA para empresas', description: 'Licencia anual por empresa con curso, evaluación, certificados verificables y dossier de cumplimiento.', image: `${SITE}/ilustraciones/cartel/archivar-1120.webp`, brand: { '@type': 'Brand', name: 'Alfabeta' }, offers: ofertas };
