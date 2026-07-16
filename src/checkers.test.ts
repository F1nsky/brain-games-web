import { describe, expect, it } from 'vitest';
import { applyCheckersMove, createBoard, getLegalMoves } from './checkers';

describe('checkers engine', () => {
  it('creates a standard 24-piece board', () => {
    expect(createBoard().filter(Boolean)).toHaveLength(24);
  });

  it('moves a piece and clears its original square', () => {
    const board = createBoard();
    const move = getLegalMoves(board, 'ember')[0];
    const next = applyCheckersMove(board, move);
    expect(next[move.from]).toBeNull();
    expect(next[move.to]?.color).toBe('ember');
  });
});
