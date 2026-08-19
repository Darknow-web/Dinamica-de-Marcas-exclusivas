import { motion, AnimatePresence } from 'framer-motion';
import { useMemo, useState } from 'react';
import { STAGES, TOYS, TOY_SAFETY, TOY_SIZES, TOY_TYPES, TOY_IMPORTANCE } from '../data/toys';
import type { Stage, Toy } from '../data/toys';
import { Bar, Button, ComboFx, Screen, TopBar, Counter, useToast } from '../components/UI';
import { burst, bigWin } from '../components/fx';
import { sfx, haptic } from '../game/audio';
import { sample, shuffle } from '../game/utils';

type Phase = 'intro' | 'stage' | 'type' | 'size' | 'safety' | 'result';

const STAGE_KEYS: Stage[] = ['cachorro', 'joven', 'adulto', 'senior'];

interface SizeQ { text: string; answer: 'pequeno' | 'mediano' | 'grande' }
const SIZE_QS: SizeQ[] = [
  { text: 'Un Bulldog Francés de 9 kg. ¿Qué tipo de juguete le corresponde?', answer: 'pequeno' },
  { text: 'Un Border Collie de 18 kg muy activo.', answer: 'mediano' },
  { text: 'Un Pastor Alemán de 34 kg que destroza todo.', answer: 'grande' },
  { text: 'Un Chihuahua de 4 kg con dientes delicados.', answer: 'pequeno' },
  { text: 'Un Labrador de 30 kg que se lleva todo a la boca.', answer: 'grande' },
];

export default function ToysGame({
  onExit, onFinish,
}: { onExit: () => void; onFinish: (r: { xp: number; perfect: boolean; combo: number }) => void }) {
  const [phase, setPhase] = useState<Phase>('intro');
  const [score, setScore] = useState(0);
  const [right, setRight] = useState(0);
  const [total, setTotal] = useState(0);
  const [combo, setCombo] = useState(0);
  const [best, setBest] = useState(0);
  const { toast, show } = useToast();

  const hit = (ok: boolean, msg: string) => {
    setTotal((t) => t + 1);
    if (ok) {
      setRight((r) => r + 1);
      setScore((s) => s + 100);
      const nc = combo + 1;
      setCombo(nc);
      setBest((b) => Math.max(b, nc));
      sfx.correct();
      if (nc >= 2) sfx.combo(nc);
      haptic([10, 40, 12]);
      burst(0.5, 0.55);
      show(msg, 'ok');
    } else {
      setCombo(0);
      sfx.wrong();
      haptic([24, 60, 24]);
      show(msg, 'bad');
    }
  };

  const next = (p: Phase) => { sfx.levelUp(); setPhase(p); };

  const finishAll = () => {
    const xp = score + best * 25 + (right === total ? 350 : 0);
    setScore(xp);
    setPhase('result');
    bigWin();
    sfx.win();
    onFinish({ xp, perfect: right === total, combo: best });
  };

  const header = (
    <>
      <TopBar title="Zona Juguetes" sub={phase === 'intro' ? 'Antes de empezar' : `Aciertos ${right}/${total}`} onBack={onExit}
        right={<div className="pill">⭐ {score}</div>} />
      <ComboFx combo={combo} />
    </>
  );

  if (phase === 'intro') {
    return (
      <Screen k="toy-intro">
        {header}
        <div className="card stack">
          <h3 style={{ fontSize: 18 }}>¿Por qué son importantes los juguetes?</h3>
          {TOY_IMPORTANCE.map((t, i) => (
            <motion.div key={i} className="row" initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}>
              <div style={{ fontSize: 24 }}>{t.icon}</div>
              <div style={{ fontSize: 13.5, fontWeight: 700 }}>{t.text}</div>
            </motion.div>
          ))}
        </div>
        <div className="card card-tight hint">
          Ahora vienen 4 retos: <b>etapa de vida</b>, <b>tipo y beneficio</b>, <b>tamaño del perro</b> y <b>seguridad</b>. 🧸
        </div>
        <Button variant="primary" onClick={() => next('stage')}>▶ ¡Vamos!</Button>
        {toast}
      </Screen>
    );
  }

  if (phase === 'stage') return <StageRound header={header} toast={toast} hit={hit} onDone={() => next('type')} />;
  if (phase === 'type') return <TypeRound header={header} toast={toast} hit={hit} onDone={() => next('size')} />;
  if (phase === 'size') return <SizeRound header={header} toast={toast} hit={hit} onDone={() => next('safety')} />;
  if (phase === 'safety') return <SafetyRound header={header} toast={toast} hit={hit} onDone={finishAll} />;

  return (
    <Screen k="toy-res">
      <TopBar title="Zona Juguetes" onBack={onExit} />
      <motion.div className="card center stack" initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
        <div style={{ fontSize: 62 }}>{right === total ? '🧸' : '🐾'}</div>
        <h1 style={{ fontSize: 24 }}>{right}/{total} correctas</h1>
        <div style={{ fontSize: 40, fontWeight: 900, color: 'var(--sp-yellow)' }}>
          <Counter to={score} /> <span style={{ fontSize: 16 }}>XP</span>
        </div>
        <span className="pill">🔥 mejor racha x{best}</span>
      </motion.div>
      <div className="card stack" style={{ gap: 8 }}>
        <h3 style={{ fontSize: 15 }}>Para recordar</h3>
        {STAGE_KEYS.map((s) => (
          <div key={s} className="row" style={{ alignItems: 'flex-start', gap: 8 }}>
            <div style={{ fontSize: 20 }}>{STAGES[s].emoji}</div>
            <div className="grow">
              <div style={{ fontSize: 13, fontWeight: 900 }}>{STAGES[s].label} ({STAGES[s].range})</div>
              <div className="hint">{STAGES[s].tip}</div>
            </div>
          </div>
        ))}
      </div>
      <Button variant="primary" onClick={onExit}>Volver al menú</Button>
    </Screen>
  );
}

/* ------------------ Ronda 1: etapa de vida ------------------ */
function StageRound({ header, toast, hit, onDone }: {
  header: React.ReactNode; toast: React.ReactNode;
  hit: (ok: boolean, msg: string) => void; onDone: () => void;
}) {
  const list = useMemo<Toy[]>(() => shuffle(STAGE_KEYS.flatMap((s) => sample(TOYS.filter((t) => t.stage === s), 2))), []);
  const [i, setI] = useState(0);
  const [locked, setLocked] = useState(false);
  const toy = list[i];

  const pick = (s: Stage) => {
    if (locked) return;
    setLocked(true);
    const ok = s === toy.stage;
    hit(ok, ok ? `¡Sí! ${toy.category} para ${STAGES[toy.stage].label.toLowerCase()}` : `Va en ${STAGES[toy.stage].label} (${STAGES[toy.stage].range})`);
    setTimeout(() => {
      if (i + 1 >= list.length) onDone();
      else { setI(i + 1); setLocked(false); }
    }, 1100);
  };

  return (
    <Screen k="toy-stage">
      {header}
      <Bar value={i} max={list.length} thin />
      <div className="center"><span className="pill">RETO 1 · ETAPA DE VIDA</span></div>
      <AnimatePresence mode="wait">
        <motion.div key={toy.id} className="stack" initial={{ opacity: 0, scale: 0.85, rotate: -6 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 0.85 }}>
          <div className="toy-card" style={{ aspectRatio: '4/3' }}>
            <img src={toy.img} alt={toy.name} />
          </div>
          <div className="center">
            <h3 style={{ fontSize: 19 }}>{toy.name}</h3>
            <div className="hint">{toy.category}</div>
          </div>
        </motion.div>
      </AnimatePresence>
      <h3 style={{ fontSize: 15, textAlign: 'center' }}>¿Para qué etapa es ideal?</h3>
      <div className="grid-2">
        {STAGE_KEYS.map((s) => (
          <motion.button key={s} className="opt center" whileTap={{ scale: 0.96 }}
            style={{ borderLeft: `5px solid ${STAGES[s].color}` }} onClick={() => pick(s)}>
            <div style={{ fontSize: 26 }}>{STAGES[s].emoji}</div>
            <div style={{ fontSize: 14, fontWeight: 900 }}>{STAGES[s].label}</div>
            <div className="tiny">{STAGES[s].range}</div>
          </motion.button>
        ))}
      </div>
      {toast}
    </Screen>
  );
}

/* ------------------ Ronda 2: tipo → beneficio ------------------ */
function TypeRound({ header, toast, hit, onDone }: {
  header: React.ReactNode; toast: React.ReactNode;
  hit: (ok: boolean, msg: string) => void; onDone: () => void;
}) {
  const order = useMemo(() => shuffle(TOY_TYPES.map((_, i) => i)), []);
  const benefits = useMemo(() => shuffle(TOY_TYPES.map((t, i) => ({ i, text: t.benefit }))), []);
  const [step, setStep] = useState(0);
  const [locked, setLocked] = useState(false);
  const cur = TOY_TYPES[order[step]];

  const pick = (idx: number) => {
    if (locked) return;
    setLocked(true);
    const ok = idx === order[step];
    hit(ok, ok ? '¡Correcto! 🎯' : `${cur.type}: ${cur.benefit}`);
    setTimeout(() => {
      if (step + 1 >= order.length) onDone();
      else { setStep(step + 1); setLocked(false); }
    }, 1200);
  };

  return (
    <Screen k="toy-type">
      {header}
      <Bar value={step} max={order.length} thin />
      <div className="center"><span className="pill">RETO 2 · TIPO Y BENEFICIO</span></div>
      <motion.div key={step} className="card center stack" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
        <div style={{ fontSize: 48 }}>{cur.icon}</div>
        <h2 style={{ fontSize: 22 }}>{cur.type}</h2>
        <div className="hint">¿Cuál es su beneficio principal?</div>
      </motion.div>
      <div className="stack" style={{ gap: 9 }}>
        {benefits.map((b) => (
          <motion.button key={b.i} className="opt" whileTap={{ scale: 0.98 }} onClick={() => pick(b.i)}>
            {b.text}
          </motion.button>
        ))}
      </div>
      {toast}
    </Screen>
  );
}

/* ------------------ Ronda 3: tamaño ------------------ */
function SizeRound({ header, toast, hit, onDone }: {
  header: React.ReactNode; toast: React.ReactNode;
  hit: (ok: boolean, msg: string) => void; onDone: () => void;
}) {
  const qs = useMemo(() => sample(SIZE_QS, 3), []);
  const [i, setI] = useState(0);
  const [locked, setLocked] = useState(false);
  const q = qs[i];

  const pick = (k: 'pequeno' | 'mediano' | 'grande') => {
    if (locked) return;
    setLocked(true);
    const ok = k === q.answer;
    hit(ok, ok ? `¡Bien! ${TOY_SIZES[q.answer].examples}` : `Es ${TOY_SIZES[q.answer].label} (${TOY_SIZES[q.answer].range})`);
    setTimeout(() => {
      if (i + 1 >= qs.length) onDone();
      else { setI(i + 1); setLocked(false); }
    }, 1400);
  };

  return (
    <Screen k="toy-size">
      {header}
      <Bar value={i} max={qs.length} thin />
      <div className="center"><span className="pill">RETO 3 · TAMAÑO DEL PERRO</span></div>
      <motion.div key={i} className="card center stack" initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
        <div style={{ fontSize: 44 }}>🐕</div>
        <h3 style={{ fontSize: 17 }}>{q.text}</h3>
      </motion.div>
      <div className="stack" style={{ gap: 9 }}>
        {(['pequeno', 'mediano', 'grande'] as const).map((k) => (
          <motion.button key={k} className="opt" whileTap={{ scale: 0.98 }} onClick={() => pick(k)}>
            <div className="row" style={{ gap: 10 }}>
              <span style={{ fontSize: 24 }}>{TOY_SIZES[k].emoji}</span>
              <div>
                <div style={{ fontWeight: 900 }}>{TOY_SIZES[k].label} · {TOY_SIZES[k].range}</div>
                <span className="why">{TOY_SIZES[k].examples}</span>
              </div>
            </div>
          </motion.button>
        ))}
      </div>
      {toast}
    </Screen>
  );
}

/* ------------------ Ronda 4: seguridad ------------------ */
function SafetyRound({ header, toast, hit, onDone }: {
  header: React.ReactNode; toast: React.ReactNode;
  hit: (ok: boolean, msg: string) => void; onDone: () => void;
}) {
  const qs = useMemo(() => shuffle([...sample(TOY_SAFETY.filter((s) => s.safe), 3), ...sample(TOY_SAFETY.filter((s) => !s.safe), 3)]), []);
  const [i, setI] = useState(0);
  const [locked, setLocked] = useState(false);
  const q = qs[i];

  const pick = (yes: boolean) => {
    if (locked) return;
    setLocked(true);
    const ok = yes === q.safe;
    hit(ok, ok ? '¡Correcto! 🛡️' : q.safe ? 'Sí es una buena práctica ✅' : 'No, eso es riesgoso ⚠️');
    setTimeout(() => {
      if (i + 1 >= qs.length) onDone();
      else { setI(i + 1); setLocked(false); }
    }, 1100);
  };

  return (
    <Screen k="toy-safe">
      {header}
      <Bar value={i} max={qs.length} thin />
      <div className="center"><span className="pill">RETO 4 · SEGURIDAD</span></div>
      <AnimatePresence mode="wait">
        <motion.div key={i} className="card center stack" style={{ minHeight: 190, justifyContent: 'center' }}
          initial={{ rotateY: 90, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} exit={{ rotateY: -90, opacity: 0 }}>
          <div style={{ fontSize: 40 }}>🛡️</div>
          <h3 style={{ fontSize: 18, lineHeight: 1.35 }}>{q.text}</h3>
          <div className="hint">¿Es una recomendación correcta?</div>
        </motion.div>
      </AnimatePresence>
      <div className="grid-2">
        <Button variant="gold" onClick={() => pick(true)}>👍 SÍ</Button>
        <Button onClick={() => pick(false)} style={{ background: 'linear-gradient(180deg,#FF6B6B,#D62828)', color: '#fff' }}>👎 NO</Button>
      </div>
      {toast}
    </Screen>
  );
}
