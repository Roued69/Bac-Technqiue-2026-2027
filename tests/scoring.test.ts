import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COEFFICIENTS } from '../client/src/data';
import { calculateBacScore, gradeSession, clampMark } from '../client/src/scoring';
test('unanswered questions count in /20 denominator', () => {
  assert.equal(gradeSession([true, false, true], 10), 4);
  assert.equal(gradeSession([], 0), 0);
  assert.equal(gradeSession(Array(40).fill(true), 40), 20);
});
test('coefficient total is 16 and FG follows official 2026 formula', () => {
  assert.equal(COEFFICIENTS.reduce((n,c)=>n+c.coef,0),16);
  const marks = Object.fromEntries(COEFFICIENTS.map(c=>[c.key,10]));
  assert.deepEqual(calculateBacScore(marks), {moyenne:10, fg:100});
  assert.deepEqual(calculateBacScore({}), {moyenne:null,fg:null});
  assert.equal(calculateBacScore(marks, 18).moyenne, 10.5);
});
test('marks cannot escape allowed bounds or propagate NaN', () => {
  assert.equal(clampMark('nan'),0); assert.equal(clampMark(-4),0); assert.equal(clampMark(99),20);
  const marks=Object.fromEntries(COEFFICIENTS.map(c=>[c.key,99]));
  assert.equal(calculateBacScore(marks).fg,200);
});
