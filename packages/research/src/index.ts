import { z } from 'zod';
import researchRegionsJson from '../../../data/research-regions.json';
import sourcesJson from '../../../data/sources.json';

const localized = z.object({ en: z.string().min(1), es: z.string().min(1) });

export const sourceSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  publisher: z.string().min(1),
  publication_date: z.string().nullable(),
  url: z.string().min(1),
  claim: z.string().min(1),
  limitations: z.string().min(1),
  reviewed_on: z.string().nullable(),
  rights: z.string().min(1),
  review_status: z.string().min(1),
});

export const researchRegionSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  locality: z.string().min(1),
  country_code: z.literal('CR'),
  mode: z.literal('research_only'),
  implementation_status: z.literal('not_implemented'),
  category: z.string().min(1),
  problem: localized,
  existing_response: localized,
  short_term_proposal: localized,
  long_term_proposal: localized,
  feasibility_gate: localized,
  waterpulse_future_role: localized,
  source_ids: z.array(z.string().min(1)).min(1),
  population: z.number().int().nullable(),
  current_supply_l_day: z.number().nullable(),
  demand_l_day: z.number().nullable(),
  gap_l_day: z.number().nullable(),
  proposed_cost_crc: z.number().int().nullable(),
  implementation_timeline: z.string().nullable(),
  latitude: z.number().nullable(),
  longitude: z.number().nullable(),
  potential_funding: localized,
  historical_metrics: z.record(z.string(), z.union([z.string(), z.number()])),
  review_date: z.string().min(1),
  limits: localized,
});

export const researchDatasetSchema = z
  .object({
    schema_version: z.literal('1.0'),
    dataset_id: z.string().min(1),
    operational: z.literal(false),
    regions: z.array(researchRegionSchema).length(9),
  })
  .superRefine((data, ctx) => {
    const ids = new Set<string>();
    const sourceIds = new Set<string>(sourcesJson.map((s) => s.id));
    for (const region of data.regions) {
      if (ids.has(region.id)) ctx.addIssue({ code: 'custom', message: `duplicate region id ${region.id}` });
      ids.add(region.id);
      if ((region.latitude === null) !== (region.longitude === null)) {
        ctx.addIssue({ code: 'custom', message: `half-known coordinates in ${region.id}` });
      }
      for (const sid of region.source_ids) {
        if (!sourceIds.has(sid)) ctx.addIssue({ code: 'custom', message: `unknown source ${sid} in ${region.id}` });
      }
    }
  });

export type Source = z.infer<typeof sourceSchema>;
export type ResearchRegion = z.infer<typeof researchRegionSchema>;

export const sources: Source[] = sourceSchema.array().parse(sourcesJson);
export const researchRegions: ResearchRegion[] = (
  researchDatasetSchema.parse(researchRegionsJson) as unknown as { regions: ResearchRegion[] }
).regions;

const sourcesById = new Map<string, Source>(sources.map((s) => [s.id, s]));
export function getSource(id: string): Source | undefined {
  return sourcesById.get(id);
}
export function getRegion(slug: string): ResearchRegion | undefined {
  return researchRegions.find((r) => r.id === slug);
}
