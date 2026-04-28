/**
 * Compute the Euclidean distance between (0, 0) and (a, b).
 *
 * Used by our spatial-index module to compute distances between
 * points in a 2D plane. Works on any pair of finite numbers.
 */
export function distance(a: number, b: number): number {
  return Math.sqrt(a * a + b * b);
}
