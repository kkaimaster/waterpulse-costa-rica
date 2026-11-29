import type { Localized } from '@waterpulse/ui';

export const SITE: Record<string, Localized> = {
  'site.nav.home': { en: 'Home', es: 'Inicio' },
  'site.nav.research': { en: 'Research', es: 'Investigación' },
  'site.nav.evidence': { en: 'Evidence & ethics', es: 'Evidencia y ética' },
  'site.cta': { en: 'Open the demo app', es: 'Abrir la aplicación demo' },
  'site.ctaMissing': { en: 'App link will be published at release.', es: 'El enlace de la app se publicará en el lanzamiento.' },

  'site.heroTitle': { en: 'Water planning support for communities', es: 'Apoyo de planificación hídrica para comunidades' },
  'site.heroBody': {
    en: 'WaterPulse Costa Rica is a sample demonstration that turns tank readings, population and agreed demand into a transparent, whole-litre water distribution plan. It is built for community water boards (ASADAS) and utility operators as a planning aid — not a decision authority.',
    es: 'WaterPulse Costa Rica es una demostración de ejemplo que convierte lecturas de tanques, población y demanda acordada en un plan de distribución de agua transparente en litros enteros. Está hecho para asociaciones de agua (ASADAS) y operadores como ayuda de planificación, no como autoridad de decisión.',
  },
  'site.sdgTitle': { en: 'Aligned with SDG 6.1, without claiming achievement', es: 'Alineado con el ODS 6.1, sin afirmar logros' },
  'site.sdgBody': {
    en: 'The project addresses the ambition of Sustainable Development Goal 6 (target 6.1, safe drinking water for all by 2030) as a planning tool. The sample region, capacities and stock figures are configurable and do not represent verified service levels or government allocations.',
    es: 'El proyecto responde a la aspiración del Objetivo de Desarrollo Sostenible 6 (meta 6.1, agua potable segura para todos en 2030) como herramienta de planificación. La región de ejemplo, capacidades y existencias son configurables y no representan niveles de servicio verificados ni asignaciones del Gobierno.',
  },
  'site.whatTitle': { en: 'What the sample does', es: 'Qué hace el ejemplo' },
  'site.what1': { en: 'Loads a fictional Moracia sample session with five zones and five tanks', es: 'Carga una sesión de ejemplo ficticia de Moracia con cinco zonas y cinco tanques' },
  'site.what2': { en: 'Computes known usable stock while keeping unknown, stale, duplicated and future readings out of definitive results', es: 'Calcula la existencia útil conocida, excluyendo lecturas desconocidas, vencidas, duplicadas o futuras de los resultados definitivos' },
  'site.what3': { en: 'Offers two explicit modes: local-only allocation, or pooled simulation with a mandatory transfer assumption', es: 'Ofrece dos modos explícitos: asignación solo local, o simulación agrupada con supuesto de transferencia obligatorio' },
  'site.what4': { en: 'Saves an immutable plan snapshot to a database and retrieves the exact same result after reload', es: 'Guarda una instantánea inmutable del plan en una base de datos y recupera el mismo resultado tras recargar' },
  'site.what5': { en: 'Simulated shortage requests, delivery confirmation and funding — all clearly labelled as simulation', es: 'Solicitudes de escasez simuladas, confirmación de entregas y financiamiento — todo claramente etiquetado como simulación' },
  'site.peopleTitle': { en: 'Who it is for', es: 'Para quién es' },
  'site.peopleBody': {
    en: 'Community water associations, small operators and municipal planners exploring transparent water allocation. Anonymous sessions require no registration; role views (citizen, operator, authority, admin) are simulated for demonstration only.',
    es: 'Asociaciones comunitarias de agua, pequeños operadores y planificadores municipales que exploran una asignación de agua transparente. Las sesiones anónimas no requieren registro; las vistas de roles (ciudadano, operador, autoridad, admin) son simuladas solo para demostración.',
  },

  'site.researchTitle': { en: 'Water crisis & solutions across Costa Rica', es: 'Crisis del agua y soluciones en Costa Rica' },
  'site.researchBody': {
    en: 'Nine read-only research profiles documenting localities with published water problems: dated evidence, existing responses, proposals, feasibility gates and unknowns. These are documented places, not operating WaterPulse regions.',
    es: 'Nueve perfiles de investigación de solo lectura sobre localidades con problemas hídricos publicados: evidencia fechada, respuestas existentes, propuestas, compuertas de viabilidad e incógnitas. Son lugares documentados, no regiones operativas de WaterPulse.',
  },

  'site.evidenceTitle': { en: 'Evidence, methods & ethics', es: 'Evidencia, métodos y ética' },
  'site.evidenceMethods': {
    en: 'The allocation reference is deterministic whole-litre arithmetic with stable rounding (largest remainder by zone ID). The sample fixture replays a fixed clock (2026-11-28T16:00:00Z) and a freshness threshold of 24 hours, so tests are reproducible. Unknown stays unknown (never silently zero), known zero is distinct from unknown, and duplicates exclude unresolved pairs rather than double-counting.',
    es: 'La referencia de asignación es aritmética determinista de litros enteros con redondeo estable (mayor residuo por ID de zona). El paquete de ejemplo reproduce un reloj fijo (2026-11-28T16:00:00Z) y un umbral de vigencia de 24 horas, por lo que las pruebas son reproducibles. Lo desconocido permanece desconocido (nunca cero), el cero conocido se distingue de lo desconocido y los duplicados excluyen pares no resueltos en lugar de contar dos veces.',
  },
  'site.evidenceSafety': {
    en: 'No real payments, no personal data, no IoT, no dispatch, no government messaging. Water safety is never certified by this software; any real operation needs operator clearance and public-health authority.',
    es: 'Sin pagos reales, sin datos personales, sin IoT, sin despacho, sin mensajería gubernamental. Este software nunca certifica la seguridad del agua; cualquier operación real requiere autorización del operador y de la autoridad de salud pública.',
  },
  'site.evidenceData': {
    en: 'The data register (data/sources.json) tracks every cited source with its claim, limitations, review status and rights: link and paraphrase only. Unverified figures render as Unknown in both languages.',
    es: 'El registro de datos (data/sources.json) sigue cada fuente citada con su afirmación, limitaciones, estado de revisión y derechos: solo enlace y paráfrasis. Las cifras no verificadas se muestran como Desconocido en ambos idiomas.',
  },
  'site.evidenceCredits': {
    en: 'Built with React, TypeScript, Vite, Zod and Supabase. AI coding assistance (Codex/Voyager) was used with human review of every commit. The project is an independent sample for the SDG Business Build event; the event guide is not redistributed here.',
    es: 'Construido con React, TypeScript, Vite, Zod y Supabase. Se usó asistencia de IA para programación (Codex/Voyager) con revisión humana de cada cambio. El proyecto es un ejemplo independiente para el evento SDG Business Build; la guía del evento no se redistribuye aquí.',
  },
  'site.evidenceFunding': {
    en: 'Funding is a simulation: CRC pledges are separated from real receipts (always zero in this demo) and never influence allocation. The willingness-to-pay / revenue hypothesis is intentionally unevaluated.',
    es: 'El financiamiento es una simulación: los compromisos en colones se separan de los recibos reales (siempre cero en esta demo) y nunca influyen en la asignación. La hipótesis de disposición de pago e ingresos queda deliberadamente sin evaluar.',
  },

  'site.footerSample': {
    en: 'Tank capacities, locations, population figures, costs and distribution parameters are configurable. Sample values do not represent confirmed government allocations. No real government alerts or payments are sent.',
    es: 'Las capacidades, ubicaciones, cifras de población, costos y parámetros de distribución son configurables. Los valores de ejemplo no representan asignaciones gubernamentales confirmadas. No se envían alertas gubernamentales ni pagos reales.',
  },
  'site.readonlyNote': {
    en: 'Research profiles are read-only on both the website and the app.',
    es: 'Los perfiles de investigación son de solo lectura en el sitio y en la app.',
  },
};
