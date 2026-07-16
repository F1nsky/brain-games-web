import { describe, expect, it } from 'vitest';
import { createChallenge, euclidSteps, gcd, isPrime, sieve } from './games';

describe('game engines', () => {
  it('calculates GCD and its visual steps', () => {
    expect(gcd(48, 18)).toBe(6);
    expect(euclidSteps(48, 18)).toEqual({ result: 6, steps: [{ left: 48, right: 18, remainder: 12 }, { left: 18, right: 12, remainder: 6 }, { left: 12, right: 6, remainder: 0 }] });
  });

  it('recognizes prime numbers', () => {
    expect(isPrime(97)).toBe(true);
    expect(isPrime(91)).toBe(false);
    expect(sieve(10).map((prime, value) => prime ? value : null).filter(Boolean)).toEqual([2, 3, 5, 7]);
  });

  it('creates deterministic challenges for tests', () => {
    expect(createChallenge('even', 'easy', () => 0).answer).toBe('yes');
  });
});
