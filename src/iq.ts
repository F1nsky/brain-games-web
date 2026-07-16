export interface IqQuestion {
  category: 'Patterns' | 'Logic' | 'Spatial' | 'Math';
  prompt: string;
  detail?: string;
  options: string[];
  answer: number;
  explanation: string;
}

export const iqQuestions: IqQuestion[] = [
  { category: 'Patterns', prompt: 'What comes next?', detail: '2 · 6 · 12 · 20 · 30 · ?', options: ['36', '40', '42', '44'], answer: 2, explanation: 'The gaps grow by two: +4, +6, +8, +10, then +12.' },
  { category: 'Logic', prompt: 'All Nors are Teks. No Teks are Vims. Which statement must be true?', options: ['No Nors are Vims', 'Some Vims are Nors', 'All Vims are Teks', 'Some Teks are Nors'], answer: 0, explanation: 'If every Nor is a Tek and no Tek is a Vim, a Nor cannot be a Vim.' },
  { category: 'Math', prompt: 'A clock loses 10 minutes every hour. It is correct at noon. What does it show at 6 PM?', options: ['4:50', '5:00', '5:10', '6:00'], answer: 1, explanation: 'It loses 60 minutes across six real hours, so it displays 5:00.' },
  { category: 'Spatial', prompt: 'A cube has all faces painted, then is cut into 27 equal cubes. How many small cubes have exactly two painted faces?', options: ['8', '12', '6', '18'], answer: 1, explanation: 'The center cube on each of the 12 edges has exactly two painted faces.' },
  { category: 'Patterns', prompt: 'Choose the missing letter.', detail: 'A · C · F · J · O · ?', options: ['T', 'U', 'V', 'W'], answer: 1, explanation: 'Letter positions increase by +2, +3, +4, +5, then +6: U.' },
  { category: 'Logic', prompt: 'Maya is older than Leo. Noor is younger than Leo. Which is true?', options: ['Noor is oldest', 'Maya is older than Noor', 'Leo is older than Maya', 'They are the same age'], answer: 1, explanation: 'The order is Maya, Leo, Noor.' },
  { category: 'Math', prompt: 'If 3 machines make 3 parts in 3 minutes, how many machines make 100 parts in 100 minutes?', options: ['1', '3', '33', '100'], answer: 1, explanation: 'Each machine makes one part every three minutes. Three machines make 100 parts in 100 minutes.' },
  { category: 'Spatial', prompt: 'You face north, turn right, turn 180°, then turn left. Which way are you facing?', options: ['North', 'South', 'East', 'West'], answer: 1, explanation: 'North → east → west → south.' },
  { category: 'Patterns', prompt: 'Which number does not belong?', detail: '16 · 25 · 36 · 48 · 64', options: ['16', '36', '48', '64'], answer: 2, explanation: 'All except 48 are perfect squares.' },
  { category: 'Logic', prompt: 'Some artists are coders. All coders are curious. What follows?', options: ['All artists are curious', 'Some artists are curious', 'No artists are curious', 'All curious people are coders'], answer: 1, explanation: 'The artists who are coders must also be curious.' },
  { category: 'Math', prompt: 'A bat and ball cost $1.10. The bat costs $1 more. What does the ball cost?', options: ['$0.05', '$0.10', '$0.15', '$0.20'], answer: 0, explanation: '$1.05 + $0.05 = $1.10, with exactly a $1 difference.' },
  { category: 'Patterns', prompt: 'Complete the sequence.', detail: '1 · 1 · 2 · 3 · 5 · 8 · ?', options: ['11', '12', '13', '15'], answer: 2, explanation: 'Each number is the sum of the previous two.' },
];

export const calculateReasoningScore = (correct: number, total: number) => Math.round(70 + (correct / total) * 70);

export const scoreLabel = (score: number) => score >= 125 ? 'Exceptional pattern reasoning' : score >= 110 ? 'Strong analytical reasoning' : score >= 90 ? 'Balanced problem solving' : 'Developing reasoning skills';
