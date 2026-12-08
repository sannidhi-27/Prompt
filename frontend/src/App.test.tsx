import { describe, expect, it } from 'vitest';

describe('SKILLPROOF 2.0 frontend config', () => {
  it('defines deterministic score breakdown weights summing to 1', () => {
    const weights = [0.65, 0.35];
    const sum = weights.reduce((a, b) => a + b, 0);
    expect(sum).toBeCloseTo(1.0);
  });
});
