import { COEFFICIENTS } from './data';
export function clampMark(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) ? Math.max(0, Math.min(20, n)) : 0;
}
export function gradeSession(results: readonly boolean[], questionCount: number): number {
  if (!Number.isInteger(questionCount) || questionCount <= 0) return 0;
  const correct = results.slice(0, questionCount).filter(Boolean).length;
  return Math.round(correct / questionCount * 40) / 2;
}
export function calculateBacScore(marks: Record<string, string | number | undefined>, option: unknown = 0) {
  const complete = COEFFICIENTS.every(c => marks[c.key] !== undefined && marks[c.key] !== '');
  if (!complete) return { moyenne: null, fg: null };
  const denominator = COEFFICIENTS.reduce((n, c) => n + c.coef, 0);
  const points = COEFFICIENTS.reduce((n, c) => n + clampMark(marks[c.key]) * c.coef, 0);
  const moyenne = (points + Math.max(0, clampMark(option) - 10)) / denominator;
  const fg = 4 * moyenne + 1.5 * clampMark(marks.tech) + 1.5 * clampMark(marks.math)
    + clampMark(marks.sp) + clampMark(marks.fr) + clampMark(marks.en);
  return { moyenne, fg };
}
