import { useEffect, useMemo, useRef, useState } from 'react';
import { createChallenge, euclidSteps, gameMeta, sieve, type Challenge, type Difficulty, type GameId } from './games';
import ChessGame from './ChessGame';
import CheckersGame from './CheckersGame';
import IqTest from './IqTest';

type Screen = 'home' | 'play' | 'result' | 'lab' | 'chess' | 'checkers' | 'iq';
interface Stats { played: number; bestScore: number; streak: number; xp: number; }

const gameIds = Object.keys(gameMeta) as GameId[];
const initialStats: Stats = { played: 0, bestScore: 0, streak: 0, xp: 0 };

const Icon = ({ name }: { name: 'bolt' | 'chart' | 'sound' | 'arrow' | 'heart' | 'clock' | 'flask' }) => {
  const paths = {
    bolt: <path d="m13 2-8 12h7l-1 8 8-13h-7l1-7Z" />,
    chart: <path d="M4 20V10m6 10V4m6 16v-7m4 7H2" />,
    sound: <path d="M5 10v4h3l4 4V6L8 10H5Zm11-1a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10" />,
    arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
    heart: <path d="M20.8 4.6a5.4 5.4 0 0 0-7.6 0L12 5.8l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6L12 21l8.8-8.8a5.4 5.4 0 0 0 0-7.6Z" />,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    flask: <path d="M9 3h6m-5 0v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3m-6 11h8" />,
  };
  return <svg aria-hidden="true" viewBox="0 0 24 24">{paths[name]}</svg>;
};

function Home({ stats, start, openLab, openMode }: { stats: Stats; start: (id: GameId) => void; openLab: () => void; openMode: (mode: 'chess' | 'checkers' | 'iq') => void }) {
  const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return <>
    <header className="hero wrap">
      <div className="hero-copy">
        <div className="kicker"><span /> Train a little. Think a lot.</div>
        <h1>Small games.<br /><em>Sharp mind.</em></h1>
        <p>Quick challenges, classic strategy, and deep reasoning tests. No account. No pressure. Just one more move.</p>
        <button className="primary" onClick={() => start('pattern')}>Start a quick mix <Icon name="arrow" /></button>
      </div>
      <button className="daily" onClick={() => start('progression')}>
        <span className="daily-top"><b>DAILY / {today.toUpperCase()}</b><span>+120 XP</span></span>
        <span className="orb"><span>?</span></span>
        <strong>Today’s sequence</strong><small>One puzzle. One attempt.</small>
        <span className="daily-action">Play daily challenge <Icon name="arrow" /></span>
      </button>
    </header>

    <section className="stats wrap" aria-label="Player statistics">
      <div><span>Sessions</span><strong>{stats.played}</strong></div><div><span>Best score</span><strong>{stats.bestScore}</strong></div><div><span>Best streak</span><strong>{stats.streak}</strong></div><div><span>Total XP</span><strong>{stats.xp}</strong></div>
    </section>

    <section className="games wrap" id="games">
      <div className="section-head"><div><span>01 / GAME ROOM</span><h2>Choose your challenge</h2></div><p>Each session is five questions.<br />Difficulty adapts to your choice.</p></div>
      <div className="game-grid">
        {gameIds.map((id, index) => {
          const meta = gameMeta[id];
          return <button className={`game-card ${meta.color}`} key={id} onClick={() => start(id)}>
            <span className="card-number">0{index + 1}</span><span className="game-symbol">{meta.symbol}</span><span className="card-copy"><strong>{meta.name}</strong><small>{meta.short}</small></span><span className="circle-arrow">↗</span>
          </button>;
        })}
      </div>
    </section>

    <section className="strategy-room wrap" id="strategy">
      <div className="section-head"><div><span>02 / STRATEGY ROOM</span><h2>Play the long game</h2></div><p>Complete rule sets.<br />Computer or local multiplayer.</p></div>
      <div className="strategy-grid">
        <button className="strategy-card chess-card" onClick={() => openMode('chess')}><span className="strategy-tag">CLASSIC · 8×8</span><strong>Chess</strong><p>Plan, calculate, sacrifice. Full legal chess against a tactical computer.</p><span className="strategy-piece">♞</span><span className="strategy-link">Start a match ↗</span></button>
        <button className="strategy-card checkers-card" onClick={() => openMode('checkers')}><span className="strategy-tag">TACTICS · 8×8</span><strong>Checkers</strong><p>Chain captures, create kings, and control every diagonal.</p><span className="strategy-piece checker-art">●</span><span className="strategy-link">Start a match ↗</span></button>
        <button className="strategy-card iq-card" onClick={() => openMode('iq')}><span className="strategy-tag">12 QUESTIONS</span><strong>Reasoning Test</strong><p>Patterns, logic, spatial thinking, and mathematical intuition.</p><span className="strategy-piece iq-art">IQ</span><span className="strategy-link">Take the test ↗</span></button>
      </div>
    </section>

    <section className="lab-promo wrap">
      <div><span className="kicker"><Icon name="flask" /> Visual lab</span><h2>Don’t just solve it.<br /><em>See how it works.</em></h2><p>Explore the Euclidean algorithm and watch prime numbers emerge from the sieve.</p><button className="dark-button" onClick={openLab}>Enter the lab <Icon name="arrow" /></button></div>
      <div className="lab-art" aria-hidden="true">{Array.from({ length: 36 }, (_, index) => <span className={index % 4 === 0 || index % 7 === 0 ? 'lit' : ''} key={index}>{index + 2}</span>)}</div>
    </section>
  </>;
}

function Play({ game, difficulty, setDifficulty, challenge, question, score, lives, time, feedback, submit, quit }: {
  game: GameId; difficulty: Difficulty; setDifficulty: (value: Difficulty) => void; challenge: Challenge; question: number; score: number; lives: number; time: number; feedback: string; submit: (answer: string) => void; quit: () => void;
}) {
  const [answer, setAnswer] = useState('');
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { setAnswer(''); input.current?.focus(); }, [challenge]);
  const meta = gameMeta[game];
  const send = (event: React.FormEvent) => { event.preventDefault(); if (answer.trim()) submit(answer.trim()); };
  return <section className={`play-screen ${meta.color}`}>
    <div className="play-shell">
      <div className="play-top"><button onClick={quit}>← Exit</button><span>{meta.name}</span><div className="play-score"><span><Icon name="bolt" /> {score}</span><span><Icon name="heart" /> {lives}</span><span><Icon name="clock" /> {time}s</span></div></div>
      <div className="progress"><span style={{ width: `${question * 20}%` }} /></div>
      <div className="difficulty">{(['easy', 'medium', 'hard'] as Difficulty[]).map((level) => <button disabled={question > 0} className={difficulty === level ? 'active' : ''} onClick={() => setDifficulty(level)} key={level}>{level}</button>)}</div>
      <div className="challenge">
        <span className="question-count">QUESTION {Math.min(question + 1, 5)} / 05</span><p>{challenge.context}</p><strong>{challenge.prompt}</strong>
        <form onSubmit={send}><input ref={input} disabled={Boolean(feedback)} inputMode={game === 'even' || game === 'prime' ? 'text' : 'numeric'} value={answer} onChange={(event) => setAnswer(event.target.value)} placeholder={game === 'even' || game === 'prime' ? 'yes / no' : 'your answer'} aria-label="Your answer" /><button disabled={Boolean(feedback)}>Check <Icon name="arrow" /></button></form>
        <div className={`feedback ${feedback ? 'show' : ''}`}>{feedback || 'Take your time — accuracy builds speed.'}</div>
      </div>
    </div>
  </section>;
}

function Result({ score, correct, best, replay, home }: { score: number; correct: number; best: boolean; replay: () => void; home: () => void }) {
  return <section className="result-screen"><div className="result-card"><span className="result-kicker">SESSION COMPLETE</span><div className="result-ring"><strong>{score}</strong><small>XP</small></div><h2>{best ? 'New personal best!' : correct >= 4 ? 'That was sharp.' : 'Every round counts.'}</h2><p>You solved {correct} of 5 challenges. Your brain showed up — that is the win.</p><div className="result-actions"><button className="primary" onClick={replay}>Play again <Icon name="arrow" /></button><button className="text-button" onClick={home}>Back to game room</button></div></div></section>;
}

function Lab({ close }: { close: () => void }) {
  const [mode, setMode] = useState<'gcd' | 'prime'>('gcd');
  const [left, setLeft] = useState(84); const [right, setRight] = useState(30); const [limit, setLimit] = useState(50);
  const euclid = useMemo(() => euclidSteps(left, right), [left, right]); const primes = useMemo(() => sieve(limit), [limit]);
  return <section className="lab-screen"><div className="lab-shell">
    <div className="lab-nav"><button onClick={close}>← Game room</button><strong>VISUAL / LAB</strong><span>Interactive algorithms</span></div>
    <div className="lab-title"><span>02 / UNDER THE HOOD</span><h1>Watch math<br /><em>make sense.</em></h1></div>
    <div className="lab-tabs"><button className={mode === 'gcd' ? 'active' : ''} onClick={() => setMode('gcd')}>Euclidean algorithm</button><button className={mode === 'prime' ? 'active' : ''} onClick={() => setMode('prime')}>Prime sieve</button></div>
    {mode === 'gcd' ? <div className="algorithm-panel">
      <aside><span>INPUT VALUES</span><label>First number<input type="number" min="1" max="999" value={left} onChange={(e) => setLeft(Number(e.target.value) || 1)} /></label><label>Second number<input type="number" min="1" max="999" value={right} onChange={(e) => setRight(Number(e.target.value) || 1)} /></label><div className="answer-box"><small>GREATEST COMMON DIVISOR</small><strong>{euclid.result}</strong></div></aside>
      <div className="steps"><span>STEP-BY-STEP</span>{euclid.steps.map((step, index) => <div className="step" key={`${step.left}-${step.right}`}><b>{String(index + 1).padStart(2, '0')}</b><code>{step.left} = {Math.floor(step.left / step.right)} × {step.right} + <em>{step.remainder}</em></code></div>)}</div>
    </div> : <div className="algorithm-panel sieve-panel">
      <aside><span>NUMBER RANGE</span><label>Explore up to {limit}<input type="range" min="20" max="100" step="10" value={limit} onChange={(e) => setLimit(Number(e.target.value))} /></label><div className="answer-box"><small>PRIMES FOUND</small><strong>{primes.filter(Boolean).length}</strong></div></aside>
      <div className="number-grid">{primes.slice(2).map((prime, index) => <span className={prime ? 'prime' : 'composite'} key={index}>{index + 2}</span>)}</div>
    </div>}
  </div></section>;
}

function App() {
  const [screen, setScreen] = useState<Screen>('home'); const [game, setGame] = useState<GameId>('even'); const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [challenge, setChallenge] = useState(() => createChallenge('even', 'medium')); const [question, setQuestion] = useState(0); const [score, setScore] = useState(0); const [correct, setCorrect] = useState(0); const [lives, setLives] = useState(3); const [time, setTime] = useState(45); const [feedback, setFeedback] = useState('');
  const [stats, setStats] = useState<Stats>(() => { try { return JSON.parse(localStorage.getItem('brain-game-stats') || 'null') || initialStats; } catch { return initialStats; } });

  const finish = (finalScore: number, finalCorrect: number) => {
    const updated = { played: stats.played + 1, bestScore: Math.max(stats.bestScore, finalScore), streak: Math.max(stats.streak, finalCorrect), xp: stats.xp + finalScore };
    setStats(updated); localStorage.setItem('brain-game-stats', JSON.stringify(updated)); setScreen('result');
  };
  useEffect(() => {
    if (screen !== 'play') return;
    if (time <= 0) { finish(score, correct); return; }
    const timer = window.setTimeout(() => setTime((value) => value - 1), 1000); return () => window.clearTimeout(timer);
  }, [screen, time]);
  const start = (id: GameId) => { setGame(id); setChallenge(createChallenge(id, difficulty)); setQuestion(0); setScore(0); setCorrect(0); setLives(3); setTime(45); setFeedback(''); setScreen('play'); window.scrollTo(0, 0); };
  const submit = (answer: string) => {
    const right = answer.toLowerCase() === challenge.answer.toLowerCase(); const nextScore = score + (right ? 100 + time : 0); const nextCorrect = correct + (right ? 1 : 0); const nextLives = lives - (right ? 0 : 1);
    setScore(nextScore); setCorrect(nextCorrect); setLives(nextLives); setFeedback(right ? `Correct · +${100 + time} XP` : `Not quite · the answer was ${challenge.answer}`);
    window.setTimeout(() => { if (question >= 4 || nextLives <= 0) finish(nextScore, nextCorrect); else { setQuestion((value) => value + 1); setChallenge(createChallenge(game, difficulty)); setFeedback(''); } }, 700);
  };

  return <main>
    {screen === 'home' && <><nav className="nav wrap"><a className="logo" href="#top"><span>B</span> Brain Games</a><div><a href="#games">Quick games</a><a href="#strategy">Strategy</a><button onClick={() => setScreen('lab')}>Visual lab</button><a href="https://github.com/F1nsky/brain-games-web">GitHub ↗</a></div><span className="nav-xp"><Icon name="bolt" /> {stats.xp} XP</span></nav><Home stats={stats} start={start} openLab={() => setScreen('lab')} openMode={(mode) => { setScreen(mode); window.scrollTo(0, 0); }} /><footer className="wrap"><span>Brain Games</span><p>Built by Vasiliy Winter · QA × Frontend</p><a href="#top">Back to top ↑</a></footer></>}
    {screen === 'play' && <Play game={game} difficulty={difficulty} setDifficulty={(value) => { setDifficulty(value); setChallenge(createChallenge(game, value)); }} challenge={challenge} question={question} score={score} lives={lives} time={time} feedback={feedback} submit={submit} quit={() => setScreen('home')} />}
    {screen === 'result' && <Result score={score} correct={correct} best={score >= stats.bestScore} replay={() => start(game)} home={() => setScreen('home')} />}
    {screen === 'lab' && <Lab close={() => setScreen('home')} />}
    {screen === 'chess' && <ChessGame onExit={() => setScreen('home')} />}
    {screen === 'checkers' && <CheckersGame onExit={() => setScreen('home')} />}
    {screen === 'iq' && <IqTest onExit={() => setScreen('home')} />}
  </main>;
}

export default App;
