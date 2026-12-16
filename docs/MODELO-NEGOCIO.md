# Modelo de negocio — Alfabetización en IA

Documento de referencia para todos los agentes. Lo mantiene el propietario; el
`estratega-ceo` puede proponer cambios en `scripts/ESTRATEGIA.md`, pero **precios,
condiciones y ofertas nuevas solo los cambia el propietario** (van a "Acciones del
propietario").

---

## 1. Qué problema resolvemos

Desde el 2 de febrero de 2025, el artículo 4 del Reglamento (UE) 2024/1689 obliga a las
empresas que usan sistemas de IA a adoptar medidas de alfabetización en IA para su
personal. La mayoría de las pymes españolas ya usan IA (ChatGPT, Copilot, Gemini,
herramientas con IA integrada) sin formación, sin política escrita y sin saber qué
datos están metiendo en ellas.

**Matiz que condiciona todo el mensaje:** tras el paquete Digital Omnibus, la Comisión
indica que la alfabetización sigue siendo una obligación, pero ya no se exige un nivel
concreto ("suficiente"). No hay certificado oficial ni horas mínimas, pero sí hay que
poder demostrar qué medidas se han tomado. Por eso **no vendemos miedo a la multa**:
vendemos *cumplir y documentarlo en una tarde, y que tu equipo use la IA bien*.
(Verificado el 2026-12-11 en digital-strategy.ec.europa.eu; el `instructor` lo revisa
en cada cambio normativo.)

## 2. Cliente

- **Principal:** pyme española de 5 a 100 personas que ya usa IA sin control. Quien
  decide: gerente/propietario o responsable de RRHH/administración. Busca resolverlo
  rápido, barato y con un papel que lo demuestre.
- **Prescriptor:** asesorías, gestorías y consultoras que ya tienen la confianza de esas
  pymes y buscan servicios que añadir (programa de partners).
- **Secundario:** autónomos con equipo pequeño y despachos profesionales.

## 3. Propuesta de valor (una frase)

> Tu equipo aprende a usar la IA con criterio y tú tienes documentado el artículo 4.
> Por empresa, no por persona. En una tarde.

Diferencias frente a la competencia (cursos de 20 h a ~130 € por persona, academias
grandes con FUNDAE): precio **por empresa**, itinerarios **por rol** con ejemplos de
oficina reales, **dossier de cumplimiento** incluido, certificado verificable, y un
profesional con nombre detrás (docente de ESIC y EIG).

## 4. Oferta y precios (hipótesis de lanzamiento, sin IVA)

| Producto | Precio | Incluye |
|---|---|---|
| **Plan Equipo** (hasta 10 personas) | 199 €/año | Curso online por roles (3 h y cuarto) con cuatro vídeos cortos por módulo, prácticas guiadas, evaluación, certificados verificables, dossier de cumplimiento, plantilla de política de uso de IA, biblioteca de 80 peticiones, kit de gerencia, actualizaciones 12 meses. En preparación: directo mensual en grupo |
| **Plan Empresa** (11-50) | 499 €/año | Lo anterior + panel de seguimiento + soporte por correo |
| **Plan Grande** (51-250) | 999 €/año | Lo anterior + itinerario de dirección + revisión de la política por el propietario |
| Extra: **Sesión en directo** (2 h, online, para el equipo) | 449 € | Taller práctico con sus herramientas y sus casos |
| Extra: **Diagnóstico de implantación de IA** | 749 € | Entrevista + informe: qué automatizar, con qué herramienta, en qué orden. Puerta a consultoría a medida |
| **Afiliados** | 10 % de comisión sobre la primera compra (sin IVA); su cliente paga un 10 % menos el primer año | Código y enlace propios, panel de ventas y comisiones. Decidido por el propietario el 16-12-2026 |

Decidido por el propietario el 11-12-2026: los tres planes llevan todo lo «en preparación» (`docs/PLAN-CURSO.md`) y los
precios se mantienen hasta las 10 primeras ventas. La web no lo anuncia hasta que exista.

Garantía: 14 días si no se ha completado ningún módulo. Suscripción anual que se renueva sola al mismo
precio (decidido por el propietario el 16-12-2026); se cancela con un clic desde el panel. FUNDAE: fase 3, con una entidad organizadora asociada.

## 5. Embudo y cifras objetivo

```
Tráfico (SEO + LinkedIn + partners)
  → Diagnóstico gratuito (o descarga de la plantilla)
  → Resultado con plan recomendado
  → Checkout
  → Pago → Alta del equipo → Certificados (prueba social, renovación)
  → Upsell: sesión en directo / implantación
```

Objetivo del propietario: **~3.000 €/mes de media con el mínimo esfuerzo**. Supuestos
para llegar (a validar por el `analista`):

| Palanca | Supuesto | €/mes |
|---|---|---|
| Ventas de planes | 6 al mes con ticket medio de 380 € | 2.280 |
| Extras | 1 sesión en directo + 0,5 diagnósticos | 825 |
| **Total** | | **~3.100** |

Para 6 ventas/mes con un 3 % de conversión del diagnóstico a la compra hacen falta
~200 diagnósticos/mes; con un 15 % de visita → diagnóstico, ~1.350 visitas
cualificadas/mes, o su equivalente en ventas por partners.

## 6. Canales, por orden de prioridad

1. **Afiliados (asesorías, gestorías y consultores).** Es el canal con más dinero por hora: una
   asesoría con 80 clientes vale más que 10.000 visitas. Primer encargo del CEO.
2. **LinkedIn (página de empresa)** — 3 publicaciones por semana con aprobación del
   propietario (`ROUTINE_LINKEDIN.md`). Formato estrella: "así no / así sí".
3. **SEO** — long tail de "IA para pymes", Reglamento de IA explicado para pymes,
   AESIA, ChatGPT en la empresa, política de uso. Volúmenes reales en
   `scripts/calendario.json` (Ahrefs ES, 2026-12-11).
4. **Red propia del propietario** — alumnos de máster, contactos, las 2 empresas que ya
   lo han pedido. Es una acción del propietario, no de los agentes.

## 7. Qué NO hacemos

- No prometemos "certificación oficial" ni "evitar multas".
- No vendemos por persona ni por horas.
- No hacemos consultoría a medida dentro de Alfabetización en IA más allá del diagnóstico: lo
  grande se deriva al propietario aparte.
- No enviamos correos a leads ni a partners sin que el propietario los apruebe.

## 8. Métricas que importan (por este orden)

€ cobrados/mes · ventas/mes y ticket medio · conversión diagnóstico → pago · partners
activos (con al menos una venta) · renovaciones · leads/semana · tráfico cualificado
a `/diagnostico` y `/precios`.

## 9. Acciones del propietario para arrancar

1. Confirmar nombre y dominio; registrar dominio y verificar en Resend.
2. Crear cuenta de Stripe (productos y precios de la tabla, con `lookup_key`
   `equipo_anual`, `empresa_anual`, `grande_anual`, `sesion_directo`, `diagnostico`).
3. Crear proyecto de Supabase (región UE).
4. Crear la página de empresa de LinkedIn y conectarla en Supermetrics.
5. Hablar con Francis y 4 asesorías más para el programa de partners.
6. Avisar a las 2 empresas que ya lo pidieron: son las primeras ventas y los primeros
   testimonios reales.
