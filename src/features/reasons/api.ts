import { z } from 'zod';
import { request } from '../../core/api/http';
import { ClaimOutSchema } from '../../core/api/sources';

/** The denial reasons the decoder explains. Only the reasons come from the server; pasted text never goes to it. */

const ReasonSchema = z.object({
  id: z.string(),
  label: z.string(),
  says: z.string(),
  phrases: z.array(z.string().regex(/^[a-z0-9]+( [a-z0-9]+)*$/)).min(1),
  next_step: z.enum(['appeal', 'provider', 'send-info']),
  meaning_claim_ids: z.array(z.string()),
  next_step_claim_ids: z.array(z.string()).min(1),
  ask_claim_ids: z.array(z.string()),
  related_claim_ids: z.array(z.string()),
});
export type Reason = z.infer<typeof ReasonSchema>;

export const ReasonsSchema = z.object({
  reasons: z.array(ReasonSchema).min(1),
  code_claim_ids: z.array(z.string()).min(1),
  general_claim_ids: z.array(z.string()),
  claims: z.record(z.string(), ClaimOutSchema),
  scope_note: z.string(),
});
export type ReasonsData = z.infer<typeof ReasonsSchema>;

export const fetchReasons = (signal?: AbortSignal) => request('/api/reasons', ReasonsSchema, { signal });
