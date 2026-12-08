/**
 * The API is not consistent about list envelopes: the public listings endpoint
 * returns `{ data, pagination }` while most management endpoints return a bare
 * array. Callers run through this helper so an envelope change cannot blank a
 * page or throw inside a `computed`.
 */

const ENVELOPE_KEYS = ['data', 'items', 'results', 'records', 'logs'];

/** Returns the first array found, either the payload itself or under a known key. */
export function asArray<T>(payload: unknown, ...keys: string[]): T[] {
  if (Array.isArray(payload)) {
    return payload as T[];
  }

  if (payload && typeof payload === 'object') {
    const record = payload as Record<string, unknown>;
    for (const key of [...keys, ...ENVELOPE_KEYS]) {
      if (Array.isArray(record[key])) {
        return record[key] as T[];
      }
    }
  }

  return [];
}

/** Returns a plain object payload, or null when the response is not an object. */
export function asRecord(payload: unknown): Record<string, unknown> | null {
  return payload && typeof payload === 'object' && !Array.isArray(payload)
    ? (payload as Record<string, unknown>)
    : null;
}
