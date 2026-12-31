/** The seven sparks of the fire: where each rests, in px of the 390 by 740 board, and when it rises in the opening. */
export type Spark = { x: number; y: number; delay: number };

export const SPARK_COUNT = 7;
/** an arc above the flame, the middle spark highest; they rise one after another, one for each vow */
export function sparks(): Spark[] {
  return Array.from({ length: SPARK_COUNT }, (_, i) => ({ x: 195 + (i - 3) * 46, y: 340 + (i - 3) ** 2 * 5, delay: Math.round((0.7 + i * 0.16) * 100) / 100 }));
}
