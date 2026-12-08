import { asArray, asRecord } from './api-shape';

describe('asArray', () => {
  it('returns a bare array unchanged', () => {
    const rows = [{ id: 'a' }];
    expect(asArray<{ id: string }>(rows)).toBe(rows);
  });

  it('unwraps the common envelopes', () => {
    expect(asArray<number>({ data: [1] })).toEqual([1]);
    expect(asArray<number>({ items: [2] })).toEqual([2]);
    expect(asArray<number>({ results: [3] })).toEqual([3]);
    expect(asArray<number>({ logs: [4] }, 'logs')).toEqual([4]);
  });

  it('prefers an explicitly named key over the generic ones', () => {
    expect(asArray<number>({ data: [1], logs: [2] }, 'logs')).toEqual([2]);
  });

  it('returns an empty array for non-list payloads', () => {
    expect(asArray(null)).toEqual([]);
    expect(asArray(undefined)).toEqual([]);
    expect(asArray('nope')).toEqual([]);
    expect(asArray({ data: 'nope' })).toEqual([]);
    expect(asArray({})).toEqual([]);
  });
});

describe('asRecord', () => {
  it('returns objects and rejects other payloads', () => {
    expect(asRecord({ a: 1 })).toEqual({ a: 1 });
    expect(asRecord([1, 2])).toBeNull();
    expect(asRecord(null)).toBeNull();
    expect(asRecord('x')).toBeNull();
  });
});
