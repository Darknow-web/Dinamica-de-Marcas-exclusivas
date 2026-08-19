import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { LEVELS, buildQuiz } from '../data/quiz';
import type { Level, Question } from '../data/quiz';
import { Bar, BrandHero, Button, ComboFx, Counter, Screen, TopBar } from '../components/UI';
import { burst, bigWin } from '../components/fx';
import { sfx, haptic } from '../game/audio';

export interface QuizResult {
  level: Level; xp: number; right: number; total: number; perfect: boolean; combo: number;
  usedPositioning: boolean;
}

export default function QuizGame({ onExit, onFinish }: { onExit: () => void; onFinish: (r: QuizResult) => void }) {
  const [level, setLevel] = useState<Level | null>(null);
  if (!level) return <LevelPicker onExit={onExit} onPick={setLevel} />;
  return <Play level={level} onExit={() => setLevel(null)} onFinish={onFinish} />;
}

function LevelPicker({ onExit, onPick }: { onExit: () => void; onPick: (l: Level) => void }) {
  return (
    <Screen k="quiz-level">
      <TopBar title="Desafío de Marcas" sub="Elige tu nivel" onBack={onExit} />
      <div className="card card-tight hint">
        8 preguntas contrarreloj. Mientras más difícil el nivel, <b>menos tiempo</b> tienes
        y <b>más puntos</b> vale cada acierto. Responder rápido suma bonus. ⚡
      </div>
      <div className="stack">
        {(['facil', 'medio', 'dificil'] as Level[]).map((l, i) => {
          const info = LEVELS[l];
          return (
            <motion.button key={l} className="card row" whileTap={{ scale: 0.97 }} style={{ gap: 14, textAlign: 'left', borderLeft: `6px solid ${info.color}` }}
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
              onClick={() => { sfx.whoosh(); onPick(l); }}>
              <div style={{ fontSize: 34 }}>{info.emoji}</div>
              <div className="grow">
                <h3 style={{ fontSize: 19 }}>{info.label}</h3>
                <div className="hint">{info.desc}</div>
                <div className="row" style={{ gap: 6, marginTop: 6 }}>
                  <span className="pill" style={{ fontSize: 10.5 }}>⏱ {info.seconds}s</span>
                  <span className="pill" style={{ fontSize: 10.5 }}>×{info.mult} puntos</span>
                </div>
              </div>
              <div style={{ fontSize: 22, opacity: .5 }}>›</div>
            </motion.button>
          );
        })}
      </div>
    </Screen>
  );
}

function Play({ level, onExit, onFinish }: { level: Level; onExit: () => void; onFinish: (r: QuizResult) => void }) {
  const info = LEVELS[level];
  const quiz = useMemo(() => buildQuiz(level), [level]);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [right, setRight] = useState(0);
  const [combo, setCombo] = useState(0);
  const [best, setBest] = useState(0);
  const [score, setScore] = useState(0);
  const [time, setTime] = useState(info.seconds);
  const [done, setDone] = useState(false);
  const answered = useRef(false);

  const q: Question | undefined = quiz[i];

  useEffect(() => {
    setTime(info.seconds);
    answered.current = false;
  }, [i, info.seconds]);

  useEffect(() => {
    if (done || picked) return;
    const t = setInterval(() => {
      setTime((s) => {
        if (s <= 1) { clearInterval(t); return 0; }
        if (s <= 3) sfx.tick();
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [i, done, picked]);

  useEffect(() => {
    if (time === 0 && !answered.current && !done) choose('__timeout__');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [time]);

  const choose = (val: string) => {
    if (answered.current || !q) return;
    answered.current = true;
    setPicked(val);
    const ok = val === q.answer;
    haptic(ok ? [10, 40, 12] : [24, 60, 24]);

    let gained = 0;
    if (ok) {
      const speedBonus = Math.round((time / info.seconds) * 60);
      gained = (100 + speedBonus) * info.mult;
      setScore((s) => s + gained);
      setRight((r) => r + 1);
      const nc = combo + 1;
      setCombo(nc);
      setBest((b) => Math.max(b, nc));
      sfx.correct();
      if (nc >= 2) sfx.combo(nc);
      burst(0.5, 0.5);
    } else {
      setCombo(0);
      sfx.wrong();
    }

    setTimeout(() => {
      if (i + 1 >= quiz.length) {
        const rr = right + (ok ? 1 : 0);
        const totalXp = score + gained + best * 30 + (rr === quiz.length ? 400 * info.mult : 0);
        setScore(totalXp);
        setDone(true);
        if (rr >= quiz.length - 1) { bigWin(); sfx.win(); } else sfx.levelUp();
        onFinish({
          level, xp: totalXp, right: rr, total: quiz.length,
          perfect: rr === quiz.length, combo: best,
          usedPositioning: quiz.some((x) => x.id.startsWith('d-slot') || x.id.startsWith('d-rival')),
        });
      } else {
        setI((x) => x + 1);
        setPicked(null);
      }
    }, ok ? 1100 : 2100);
  };

  if (done) {
    return (
      <Screen k="quiz-res">
        <TopBar title={`Desafío ${info.label}`} onBack={onExit} />
        <motion.div className="card center stack" initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <div style={{ fontSize: 62 }}>{right === quiz.length ? '👑' : right >= quiz.length * 0.7 ? '🎉' : '📘'}</div>
          <h1 style={{ fontSize: 24 }}>{right}/{quiz.length} correctas</h1>
          <div style={{ fontSize: 42, fontWeight: 900, color: 'var(--gold)' }}>
            <Counter to={score} /> <span style={{ fontSize: 17 }}>XP</span>
          </div>
          <div className="row wrap" style={{ justifyContent: 'center' }}>
            <span className="pill" style={{ background: info.color, color: '#1B1200' }}>{info.emoji} {info.label}</span>
            <span className="pill">🔥 racha x{best}</span>
          </div>
          <div className="hint">
            {right === quiz.length
              ? '¡Impecable! Ya dominas este nivel, sube la dificultad.'
              : 'Repasa en el modo Estudiar y vuelve a intentarlo.'}
          </div>
        </motion.div>
        <Button variant="primary" onClick={onExit}>Elegir otro nivel</Button>
      </Screen>
    );
  }

  if (!q) return null;
  const timePct = (time / info.seconds) * 100;

  return (
    <Screen k={`quiz-${i}`}>
      <TopBar title={`${info.emoji} ${info.label}`} sub={`Pregunta ${i + 1} de ${quiz.length}`} onBack={onExit}
        right={<div className="pill" style={{ background: time <= 3 ? 'var(--bad)' : undefined }}>⏱ {time}s</div>} />

      <div className={`bar thin ${timePct > 50 ? 'ok' : timePct > 25 ? '' : 'bad'}`}>
        <i style={{ width: `${timePct}%`, transition: 'width 1s linear' }} />
      </div>
      <Bar value={i} max={quiz.length} thin />

      <AnimatePresence mode="wait">
        <motion.div key={i} className="stack" initial={{ opacity: 0, x: 26 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -26 }}>
          {q.image && <img className="prod-shot" src={q.image} alt="Presentaciones" />}
          {q.brand && !q.image && <BrandHero brand={q.brand} compact />}
          <h3 style={{ fontSize: 17, textAlign: 'center', lineHeight: 1.35 }}>{q.prompt}</h3>

          <div className="stack" style={{ gap: 9 }}>
            {q.options.map((o) => {
              const isAns = o === q.answer;
              const cls = picked ? (isAns ? 'opt ok' : o === picked ? 'opt bad' : 'opt dim') : 'opt';
              return (
                <motion.button key={o} className={cls} whileTap={{ scale: 0.98 }} onClick={() => choose(o)} disabled={!!picked}>
                  {o}
                </motion.button>
              );
            })}
          </div>

          {picked && (
            <motion.div className="card card-tight" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              style={{ borderLeft: `5px solid ${picked === q.answer ? 'var(--ok)' : 'var(--gold)'}` }}>
              <div className="tiny">{picked === q.answer ? '¡CORRECTO!' : picked === '__timeout__' ? 'SE ACABÓ EL TIEMPO' : 'PARA RECORDAR'}</div>
              <div style={{ fontSize: 13, fontWeight: 800, marginTop: 3 }}>{q.why}</div>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>

      <ComboFx combo={combo} />
    </Screen>
  );
}
