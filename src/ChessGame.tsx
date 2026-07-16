import { useEffect, useMemo, useState } from 'react';
import { Chess, type Color, type Move, type PieceSymbol, type Square } from 'chess.js';

const pieces: Record<Color, Record<PieceSymbol, string>> = {
  w: { k: '♔', q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' },
  b: { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' },
};

const squareName = (row: number, column: number) => `${'abcdefgh'[column]}${8 - row}` as Square;
const moveValue = (move: Move) => ({ p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }[move.captured || 'k'] + (move.promotion ? 8 : 0) + Math.random());

export default function ChessGame({ onExit }: { onExit: () => void }) {
  const [fen, setFen] = useState(() => new Chess().fen());
  const [selected, setSelected] = useState<Square | null>(null);
  const [mode, setMode] = useState<'bot' | 'local'>('bot');
  const [thinking, setThinking] = useState(false);
  const game = useMemo(() => new Chess(fen), [fen]);
  const legalTargets = selected ? game.moves({ square: selected, verbose: true }).map((move) => move.to) : [];

  useEffect(() => {
    if (mode !== 'bot' || game.turn() !== 'b' || game.isGameOver()) return;
    setThinking(true);
    const timer = window.setTimeout(() => {
      const next = new Chess(game.fen());
      const moves = next.moves({ verbose: true });
      const choice = [...moves].sort((left, right) => moveValue(right) - moveValue(left))[0];
      if (choice) next.move(choice);
      setFen(next.fen());
      setThinking(false);
    }, 520);
    return () => window.clearTimeout(timer);
  }, [fen, mode]);

  const status = game.isCheckmate()
    ? `${game.turn() === 'w' ? 'Black' : 'White'} wins by checkmate`
    : game.isDraw() ? 'Draw — beautifully balanced'
      : `${game.turn() === 'w' ? 'White' : 'Black'} to move${game.inCheck() ? ' · Check' : ''}`;

  const play = (square: Square) => {
    if (thinking || game.isGameOver() || (mode === 'bot' && game.turn() === 'b')) return;
    const piece = game.get(square);
    if (selected && legalTargets.includes(square)) {
      const next = new Chess(fen);
      next.move({ from: selected, to: square, promotion: 'q' });
      setFen(next.fen());
      setSelected(null);
      return;
    }
    setSelected(piece?.color === game.turn() ? square : null);
  };

  const reset = () => { setFen(new Chess().fen()); setSelected(null); setThinking(false); };

  return <section className="strategy-screen chess-theme">
    <div className="strategy-shell">
      <header className="strategy-nav"><button onClick={onExit}>← Game room</button><strong>STRATEGY / CHESS</strong><span>{thinking ? 'Computer is thinking…' : status}</span></header>
      <div className="board-layout">
        <aside className="board-copy"><span>09 / CLASSIC</span><h1>Think<br /><em>ahead.</em></h1><p>Full legal chess with check, castling, promotion, and checkmate. Play a tactical computer or share the board.</p>
          <div className="mode-switch"><button className={mode === 'bot' ? 'active' : ''} onClick={() => { setMode('bot'); reset(); }}>Vs computer</button><button className={mode === 'local' ? 'active' : ''} onClick={() => { setMode('local'); reset(); }}>Two players</button></div>
          <button className="board-reset" onClick={reset}>New game ↻</button>
        </aside>
        <div className="board-area"><div className="board-status"><span className={`turn-dot ${game.turn()}`} />{status}</div>
          <div className="chess-board" role="grid" aria-label="Chess board">
            {game.board().flatMap((row, rowIndex) => row.map((piece, columnIndex) => {
              const square = squareName(rowIndex, columnIndex);
              return <button aria-label={`${square}${piece ? ` ${piece.color === 'w' ? 'white' : 'black'} ${piece.type}` : ''}`} className={`${(rowIndex + columnIndex) % 2 ? 'dark' : 'light'} ${selected === square ? 'selected' : ''} ${legalTargets.includes(square) ? 'target' : ''}`} onClick={() => play(square)} key={square}>
                {columnIndex === 0 && <small className="rank">{8 - rowIndex}</small>}{rowIndex === 7 && <small className="file">{'abcdefgh'[columnIndex]}</small>}{piece && <span className={`chess-piece ${piece.color}`}>{pieces[piece.color][piece.type]}</span>}
              </button>;
            }))}
          </div>
        </div>
      </div>
    </div>
  </section>;
}
