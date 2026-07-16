import { useEffect, useState } from 'react';
import { calculateReasoningScore, iqQuestions, scoreLabel } from './iq';

export default function IqTest({ onExit }: { onExit: () => void }) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const correct = answers.filter((answer, answerIndex) => answer === iqQuestions[answerIndex].answer).length;
  const score = calculateReasoningScore(correct, iqQuestions.length);

  useEffect(() => {
    if (finished) return;
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [finished]);

  const next = () => {
    if (selected === null) return;
    const updated = [...answers, selected]; setAnswers(updated); setSelected(null);
    if (index === iqQuestions.length - 1) {
      setFinished(true);
      const result = calculateReasoningScore(updated.filter((answer, answerIndex) => answer === iqQuestions[answerIndex].answer).length, iqQuestions.length);
      const best = Math.max(Number(localStorage.getItem('brain-games-reasoning-best') || 0), result);
      localStorage.setItem('brain-games-reasoning-best', String(best));
    } else setIndex((value) => value + 1);
  };
  const restart = () => { setIndex(0); setAnswers([]); setSelected(null); setFinished(false); setSeconds(0); };

  if (finished) return <section className="iq-screen"><div className="iq-shell"><header className="strategy-nav"><button onClick={onExit}>← Game room</button><strong>ASSESSMENT / RESULT</strong><span>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</span></header>
    <div className="iq-result"><span>YOUR REASONING SCORE</span><div className="iq-score"><strong>{score}</strong><small>/ 140</small></div><h1>{scoreLabel(score)}</h1><p>You solved {correct} of {iqQuestions.length} problems across patterns, logic, spatial thinking, and math.</p><div className="iq-disclaimer">This is a recreational reasoning assessment, not a standardized or clinical IQ measurement.</div><div className="result-actions"><button className="primary" onClick={restart}>Try again →</button><button className="text-button" onClick={onExit}>Back to game room</button></div></div>
    <div className="answer-review">{iqQuestions.map((question, questionIndex) => <article className={answers[questionIndex] === question.answer ? 'right' : 'wrong'} key={question.prompt}><span>{String(questionIndex + 1).padStart(2, '0')} · {question.category}</span><strong>{question.prompt}</strong><p>{question.explanation}</p></article>)}</div>
  </div></section>;

  const question = iqQuestions[index];
  return <section className="iq-screen"><div className="iq-shell"><header className="strategy-nav"><button onClick={onExit}>← Game room</button><strong>ASSESSMENT / REASONING</strong><span>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</span></header>
    <div className="iq-progress"><span style={{ width: `${((index + 1) / iqQuestions.length) * 100}%` }} /></div><div className="iq-question"><span>{question.category.toUpperCase()} · {String(index + 1).padStart(2, '0')} / {iqQuestions.length}</span><h1>{question.prompt}</h1>{question.detail && <div className="question-detail">{question.detail}</div>}<div className="iq-options">{question.options.map((option, optionIndex) => <button className={selected === optionIndex ? 'selected' : ''} onClick={() => setSelected(optionIndex)} key={option}><b>{String.fromCharCode(65 + optionIndex)}</b><span>{option}</span></button>)}</div><button className="iq-next" disabled={selected === null} onClick={next}>{index === iqQuestions.length - 1 ? 'See my result' : 'Next question'} →</button></div>
    <footer className="iq-note"><span>No calculator</span><p>Choose the best answer. You can’t go back, so trust your reasoning.</p></footer>
  </div></section>;
}
