import { describe, expect, it } from 'vitest';
import { calculateReasoningScore, iqQuestions } from './iq';

describe('reasoning assessment', () => {
  it('contains valid answer indexes', () => {
    expect(iqQuestions.every((question) => question.answer >= 0 && question.answer < question.options.length)).toBe(true);
  });

  it('maps results to the 70–140 practice range', () => {
    expect(calculateReasoningScore(0, 12)).toBe(70);
    expect(calculateReasoningScore(12, 12)).toBe(140);
  });
});
