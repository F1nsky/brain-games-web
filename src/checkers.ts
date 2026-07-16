export type PieceColor = 'ember' | 'ink';
export interface Piece { color: PieceColor; king: boolean; }
export type Board = Array<Piece | null>;
export interface CheckersMove { from: number; to: number; captured?: number; }

export const createBoard = (): Board => Array.from({ length: 64 }, (_, index) => {
  const row = Math.floor(index / 8);
  const column = index % 8;
  if ((row + column) % 2 === 0) return null;
  if (row < 3) return { color: 'ink', king: false };
  if (row > 4) return { color: 'ember', king: false };
  return null;
});

const inBounds = (row: number, column: number) => row >= 0 && row < 8 && column >= 0 && column < 8;

const movesForPiece = (board: Board, from: number): CheckersMove[] => {
  const piece = board[from];
  if (!piece) return [];
  const row = Math.floor(from / 8);
  const column = from % 8;
  const rows = piece.king ? [-1, 1] : piece.color === 'ember' ? [-1] : [1];
  const moves: CheckersMove[] = [];

  rows.forEach((rowStep) => [-1, 1].forEach((columnStep) => {
    const nextRow = row + rowStep;
    const nextColumn = column + columnStep;
    if (!inBounds(nextRow, nextColumn)) return;
    const next = nextRow * 8 + nextColumn;
    if (!board[next]) {
      moves.push({ from, to: next });
      return;
    }
    const landingRow = row + rowStep * 2;
    const landingColumn = column + columnStep * 2;
    if (board[next]?.color !== piece.color && inBounds(landingRow, landingColumn)) {
      const landing = landingRow * 8 + landingColumn;
      if (!board[landing]) moves.push({ from, to: landing, captured: next });
    }
  }));

  return moves;
};

export const getLegalMoves = (board: Board, color: PieceColor): CheckersMove[] => {
  const moves = board.flatMap((piece, index) => piece?.color === color ? movesForPiece(board, index) : []);
  const captures = moves.filter((move) => move.captured !== undefined);
  return captures.length ? captures : moves.filter((move) => move.captured === undefined);
};

export const applyCheckersMove = (board: Board, move: CheckersMove): Board => {
  const next = board.map((piece) => piece ? { ...piece } : null);
  const piece = next[move.from];
  if (!piece) return next;
  next[move.from] = null;
  if (move.captured !== undefined) next[move.captured] = null;
  const destinationRow = Math.floor(move.to / 8);
  next[move.to] = { ...piece, king: piece.king || (piece.color === 'ember' && destinationRow === 0) || (piece.color === 'ink' && destinationRow === 7) };
  return next;
};

export const chooseBotMove = (board: Board, random = Math.random) => {
  const moves = getLegalMoves(board, 'ink');
  if (!moves.length) return null;
  const ranked = [...moves].sort((left, right) => {
    const leftScore = (left.captured !== undefined ? 10 : 0) + (Math.floor(left.to / 8) === 7 ? 5 : 0);
    const rightScore = (right.captured !== undefined ? 10 : 0) + (Math.floor(right.to / 8) === 7 ? 5 : 0);
    return rightScore - leftScore;
  });
  const bestScore = (ranked[0].captured !== undefined ? 10 : 0) + (Math.floor(ranked[0].to / 8) === 7 ? 5 : 0);
  const best = ranked.filter((move) => (move.captured !== undefined ? 10 : 0) + (Math.floor(move.to / 8) === 7 ? 5 : 0) === bestScore);
  return best[Math.floor(random() * best.length)];
};
