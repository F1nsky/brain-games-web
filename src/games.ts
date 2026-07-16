export type GameId = 'even' | 'calc' | 'gcd' | 'progression' | 'prime' | 'pattern' | 'equation' | 'binary';
export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Challenge {
  prompt: string;
  answer: string;
  context: string;
}

export const gameMeta: Record<GameId, { name: string; short: string; symbol: string; color: string }> = {
  even: { name: 'Even Check', short: 'Read the number. Trust your instinct.', symbol: '02', color: 'coral' },
  calc: { name: 'Quick Calc', short: 'Mental arithmetic at full speed.', symbol: '×', color: 'blue' },
  gcd: { name: 'Common Ground', short: 'Find the greatest common divisor.', symbol: '∩', color: 'violet' },
  progression: { name: 'Missing Link', short: 'Complete the number progression.', symbol: '…', color: 'yellow' },
  prime: { name: 'Prime Time', short: 'Separate the primes from the crowd.', symbol: 'P', color: 'green' },
  pattern: { name: 'Pattern Lab', short: 'Decode sequences that change their rules.', symbol: '⌁', color: 'pink' },
  equation: { name: 'Find X', short: 'Reverse the equation and reveal the unknown.', symbol: 'x', color: 'mint' },
  binary: { name: 'Binary Rush', short: 'Switch fluently between two number worlds.', symbol: '01', color: 'apricot' },
};

const ranges: Record<Difficulty, [number, number]> = { easy: [2, 20], medium: [10, 60], hard: [30, 150] };
export const randomInt = (min: number, max: number, random = Math.random) => Math.floor(random() * (max - min + 1)) + min;

export const gcd = (left: number, right: number): number => right === 0 ? Math.abs(left) : gcd(right, left % right);
export const isPrime = (value: number) => {
  if (value < 2) return false;
  for (let divisor = 2; divisor <= Math.sqrt(value); divisor += 1) if (value % divisor === 0) return false;
  return true;
};

export const createChallenge = (game: GameId, difficulty: Difficulty, random = Math.random): Challenge => {
  const [min, max] = ranges[difficulty];
  const number = () => randomInt(min, max, random);

  if (game === 'even') {
    const value = number();
    return { prompt: String(value), answer: value % 2 === 0 ? 'yes' : 'no', context: 'Is this number even? Answer yes or no.' };
  }
  if (game === 'calc') {
    const left = number();
    const right = number();
    const operators = difficulty === 'easy' ? ['+', '−'] : ['+', '−', '×'];
    const operator = operators[randomInt(0, operators.length - 1, random)];
    const result = operator === '+' ? left + right : operator === '−' ? left - right : left * right;
    return { prompt: `${left} ${operator} ${right}`, answer: String(result), context: 'Solve the expression.' };
  }
  if (game === 'gcd') {
    const left = number();
    const right = number();
    return { prompt: `${left}  ·  ${right}`, answer: String(gcd(left, right)), context: 'Find the greatest common divisor.' };
  }
  if (game === 'progression') {
    const start = number();
    const step = randomInt(2, difficulty === 'hard' ? 12 : 7, random);
    const length = difficulty === 'easy' ? 6 : 8;
    const missing = randomInt(1, length - 2, random);
    const values = Array.from({ length }, (_, index) => start + step * index);
    return { prompt: values.map((value, index) => index === missing ? '••' : value).join('  '), answer: String(values[missing]), context: 'Which number completes the progression?' };
  }
  if (game === 'prime') {
    const value = number();
    return { prompt: String(value), answer: isPrime(value) ? 'yes' : 'no', context: 'Is this a prime number? Answer yes or no.' };
  }

  if (game === 'equation') {
    const answer = randomInt(2, difficulty === 'hard' ? 25 : 12, random);
    const factor = randomInt(2, difficulty === 'easy' ? 5 : 12, random);
    const offset = randomInt(1, difficulty === 'hard' ? 30 : 15, random);
    const total = answer * factor + offset;
    return { prompt: `${factor}x + ${offset} = ${total}`, answer: String(answer), context: 'What value is hiding behind x?' };
  }

  if (game === 'binary') {
    const value = randomInt(3, difficulty === 'easy' ? 15 : difficulty === 'medium' ? 63 : 255, random);
    const reverse = difficulty !== 'easy' && random() > 0.5;
    return reverse
      ? { prompt: value.toString(2), answer: String(value), context: 'Convert this binary number to decimal.' }
      : { prompt: String(value), answer: value.toString(2), context: 'Convert this decimal number to binary.' };
  }

  const start = randomInt(1, 8, random);
  const step = randomInt(2, 5, random);
  const quadratic = difficulty === 'hard';
  const values = Array.from({ length: 5 }, (_, index) => quadratic ? start + step * index * index : start * (step ** index));
  return { prompt: `${values.join('  ')}  ?`, answer: String(quadratic ? start + step * 25 : start * (step ** 5)), context: quadratic ? 'The gaps are growing. Find the next value.' : 'This sequence multiplies. Find the next value.' };
};

export const euclidSteps = (left: number, right: number) => {
  const steps: { left: number; right: number; remainder: number }[] = [];
  let a = Math.abs(left); let b = Math.abs(right);
  while (b !== 0) { steps.push({ left: a, right: b, remainder: a % b }); [a, b] = [b, a % b]; }
  return { result: a, steps };
};

export const sieve = (limit: number) => {
  const prime = Array.from({ length: limit + 1 }, () => true);
  prime[0] = false; prime[1] = false;
  for (let value = 2; value * value <= limit; value += 1) if (prime[value]) for (let multiple = value * value; multiple <= limit; multiple += value) prime[multiple] = false;
  return prime;
};
