import type { RegisterCancellation } from '../../../application/ports/external/ratings_source';

// The entire lookup, including a possible handoff, shares this budget.
export const deadlineMs = 6000;

export type CubTransport = (url: string, onCancel?: RegisterCancellation, budgetMs?: number) => Promise<unknown>;

// Internal handoff signal. A server response, timeout or cancellation cannot trigger a retry.
export class DirectUnavailable extends Error {}
