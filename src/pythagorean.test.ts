import { describe, expect, it } from 'vitest';
import { distance } from './pythagorean.js';

describe('distance', () => {
  it('computes the 3-4-5 right triangle', () => {
    expect(distance(3, 4)).toBe(5);
  });

  it('returns a for distance(a, 0)', () => {
    expect(distance(7, 0)).toBe(7);
  });

  it('handles negative inputs (squared, so sign drops)', () => {
    expect(distance(-3, -4)).toBe(5);
  });
});
