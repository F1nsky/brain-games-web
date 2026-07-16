import { useEffect, useMemo, useState } from 'react';
import { applyCheckersMove, chooseBotMove, createBoard, getLegalMoves, type Board, type CheckersMove, type PieceColor } from './checkers';

const other = (color: PieceColor): PieceColor => color === 'ember' ? 'ink' : 'ember';

export default function CheckersGame({ onExit }: { onExit: () => void }) {
  const [board, setBoard] = useState<Board>(() => createBoard());
  const [turn, setTurn] = useState<PieceColor>('ember');
  const [selected, setSelected] = useState<number | null>(null);
  const [mode, setMode] = useState<'bot' | 'local'>('bot');
  const [thinking, setThinking] = useState(false);
  const moves = useMemo(() => getLegalMoves(board, turn), [board, turn]);
  const selectedMoves = selected === null ? [] : moves.filter((move) => move.from === selected);
  const winner = moves.length === 0 ? other(turn) : null;

  useEffect(() => {
    if (mode !== 'bot' || turn !== 'ink' || winner) return;
    setThinking(true);
    const timer = window.setTimeout(() => {
      let next = board;
      let move = chooseBotMove(next);
      if (move) {
        next = applyCheckersMove(next, move);
        while (move.captured !== undefined) {
          const follow = getLegalMoves(next, 'ink').filter((candidate) => candidate.from === move!.to && candidate.captured !== undefined);
          if (!follow.length) break;
          move = follow[0];
          next = applyCheckersMove(next, move);
        }
      }
      setBoard(next); setTurn('ember'); setThinking(false);
    }, 520);
    return () => window.clearTimeout(timer);
  }, [turn, mode, board, winner]);

  const reset = () => { setBoard(createBoard()); setTurn('ember'); setSelected(null); setThinking(false); };
  const play = (index: number) => {
    if (thinking || winner || (mode === 'bot' && turn === 'ink')) return;
    const move = selectedMoves.find((candidate) => candidate.to === index);
    if (move) {
      const next = applyCheckersMove(board, move);
      if (move.captured !== undefined) {
        const follow = getLegalMoves(next, turn).filter((candidate) => candidate.from === move.to && candidate.captured !== undefined);
        if (follow.length) { setBoard(next); setSelected(move.to); return; }
      }
      setBoard(next); setTurn(other(turn)); setSelected(null); return;
    }
    setSelected(board[index]?.color === turn && moves.some((candidate) => candidate.from === index) ? index : null);
  };

  return <section className="strategy-screen checkers-theme"><div className="strategy-shell">
    <header className="strategy-nav"><button onClick={onExit}>← Game room</button><strong>STRATEGY / CHECKERS</strong><span>{winner ? `${winner === 'ember' ? 'Coral' : 'Ink'} wins` : thinking ? 'Computer is thinking…' : `${turn === 'ember' ? 'Coral' : 'Ink'} to move`}</span></header>
    <div className="board-layout"><aside className="board-copy"><span>10 / TACTICS</span><h1>Own the<br /><em>diagonal.</em></h1><p>Mandatory captures, chain jumps, kings, and two ways to play. Simple rules become deep decisions.</p>
      <div className="mode-switch"><button className={mode === 'bot' ? 'active' : ''} onClick={() => { setMode('bot'); reset(); }}>Vs computer</button><button className={mode === 'local' ? 'active' : ''} onClick={() => { setMode('local'); reset(); }}>Two players</button></div><button className="board-reset" onClick={reset}>New game ↻</button></aside>
      <div className="board-area"><div className="board-status"><span className={`checker-mini ${turn}`} />{winner ? 'Game complete' : `${moves.filter((move: CheckersMove) => move.captured !== undefined).length ? 'Capture required · ' : ''}${turn === 'ember' ? 'Coral' : 'Ink'} to move`}</div>
        <div className="checkers-board" role="grid" aria-label="Checkers board">{board.map((piece, index) => {
          const row = Math.floor(index / 8); const column = index % 8; const target = selectedMoves.some((move) => move.to === index);
          return <button aria-label={`square ${index + 1}`} className={`${(row + column) % 2 ? 'dark' : 'light'} ${selected === index ? 'selected' : ''} ${target ? 'target' : ''}`} onClick={() => play(index)} key={index}>{piece && <span className={`checker ${piece.color} ${piece.king ? 'king' : ''}`}>{piece.king && '✦'}</span>}</button>;
        })}</div>
      </div>
    </div>
  </div></section>;
}
