import { motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { BRANDS, TIERS } from '../data/brands';
import type { Brand } from '../data/brands';
import { Bar, Button, Screen, TopBar, Counter, ComboFx, LogoPlate } from '../components/UI';
import { burst, bigWin } from '../components/fx';
import { sfx, haptic } from '../game/audio';
import { sample, shuffle } from '../game/utils';

type Q =
  | { kind: 'photo'; brand: Brand; options: Brand[] }
  | { kind: 'species'; brand: Brand; options: string[]; answer: string }
  | { kind: 'presentation'; brand: Brand; options: string[]; answer: string }
  | { kind: 'tier'; brand: Brand; options: string[]; answer: string };

const speciesLabel = (b: Brand) => (b.species === 'ambos' ? 'Perro y gato' : b.species === 'perro' ? 'Solo perro' : 'Solo gato');

function buildQuiz(): Q[] {
  const qs: Q[] = [];

  sample(BRANDS, 4).forEach((b) => {
    qs.push({ kind: 'photo', brand: b, options: shuffle([b, ...sample(BRANDS.filter((x) => x.id !== b.id), 3)]) });
  });

  sample(BRANDS, 2).forEach((b) => {
    qs.push({ kind: 'species', brand: b, answer: speciesLabel(b), options: shuffle(['Solo perro', 'Solo gato', 'Perro y gato']) });
  });

  sample(BRANDS, 3).forEach((b) => {
    const wrong = sample(BRANDS.filter((x) => x.id !== b.id).flatMap((x) => x.presentations), 3);
    const answer = sample(b.presentations, 1)[0];
    qs.push({ kind: 'presentation', brand: b, answer, options: shuffle([answer, ...wrong]) });
  });

  sample(BRANDS, 2).forEach((b) => {
    qs.push({ kind: 'tier', brand: b, answer: TIERS[b.tier].label, options: shuffle(Object.values(TIERS).map((t) => t.label)) });
  });

  return shuffle(qs);
}

export default function PresentationsGame({
  onExit, onFinish,
}: { onExit: () => void; onFinish: (r: { xp: number; perfect: boolean; combo: number }) => void }) {
  const quiz = useMemo(buildQuiz, []);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [right, setRight] = useState(0);
  const [combo, setCombo] = useState(0);
  const [best, setBest] = useState(0);
  const [done, setDone] = useState(false);
  const [score, setScore] = useState(0);

  const q = quiz[i];

  const answerOf = (qq: Q): string => (qq.kind === 'photo' ? qq.brand.name : qq.answer);

  const choose = (val: string) => {
    if (picked) return;
    setPicked(val);
    const ok = val === answerOf(q);
    haptic(ok ? [10, 40, 12] : [24, 60, 24]);
    if (ok) {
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
        const xp = rr * 110 + best * 25 + (rr === quiz.length ? 350 : 0);
        setScore(xp);
        setDone(true);
        if (rr >= quiz.length - 1) { bigWin(); sfx.win(); } else sfx.levelUp();
        onFinish({ xp, perfect: rr === quiz.length, combo: best });
      } else {
        setI((x) => x + 1);
        setPicked(null);
      }
    }, 1200);
  };

  if (done) {
    return (
      <Screen k="pres-res">
        <TopBar title="Resultado" onBack={onExit} />
        <motion.div className="card center stack" initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <div style={{ fontSize: 62 }}>{right === quiz.length ? '👁️' : right >= quiz.length * 0.7 ? '🎉' : '📘'}</div>
          <h1 style={{ fontSize: 24 }}>{right}/{quiz.length} correctas</h1>
          <div style={{ fontSize: 40, fontWeight: 900, color: 'var(--sp-yellow)' }}>
            <Counter to={score} /> <span style={{ fontSize: 16 }}>XP</span>
          </div>
          <div className="hint">
            {right === quiz.length ? '¡Conoces las presentaciones al dedillo!' : 'Repasa las presentaciones en el modo Estudiar 📚'}
          </div>
        </motion.div>
        <Button variant="primary" onClick={onExit}>Volver al menú</Button>
      </Screen>
    );
  }

  const opts: { value: string; node: React.ReactNode }[] =
    q.kind === 'photo'
      ? q.options.map((b) => ({
          value: b.name,
          node: (
            <div className="row" style={{ gap: 10 }}>
              <LogoPlate logo={b.logo} name={b.name} onDark={b.logoOnDark} h={24} minW={92} />
              <span>{b.name}</span>
            </div>
          ),
        }))
      : q.options.map((o) => ({ value: o, node: <span>{o}</span> }));

  const title =
    q.kind === 'photo' ? '¿De qué marca son estas presentaciones?'
    : q.kind === 'species' ? `¿Para qué mascota es ${q.brand.name}?`
    : q.kind === 'presentation' ? `¿Cuál de estas presentaciones SÍ es de ${q.brand.name}?`
    : `¿En qué nivel de la pirámide está ${q.brand.name}?`;

  return (
    <Screen k={`pres-${i}`}>
      <TopBar title="Presentaciones" sub={`Pregunta ${i + 1} de ${quiz.length}`} onBack={onExit}
        right={<div className="pill">✅ {right}</div>} />
      <Bar value={i} max={quiz.length} thin />

      <motion.div key={i} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} className="stack">
        {q.kind === 'photo' ? (
          <img className="prod-shot" src={q.brand.product} alt="Presentaciones" />
        ) : (
          <div className="brand-hero" style={{ background: `linear-gradient(120deg, ${q.brand.color}, ${q.brand.color2})` }}>
            <LogoPlate logo={q.brand.logo} name={q.brand.name} onDark={q.brand.logoOnDark} h={30} minW={104} />
            <div className="grow" style={{ fontSize: 12, fontWeight: 800, color: '#fff', textShadow: '0 1px 4px rgba(0,0,0,.5)' }}>
              {q.brand.tagline}
            </div>
          </div>
        )}

        <h3 style={{ fontSize: 17, textAlign: 'center' }}>{title}</h3>

        <div className="stack" style={{ gap: 9 }}>
          {opts.map((o) => {
            const isAns = o.value === answerOf(q);
            const cls = picked ? (isAns ? 'opt ok' : o.value === picked ? 'opt bad' : 'opt') : 'opt';
            return (
              <motion.button key={o.value} className={cls} whileTap={{ scale: 0.98 }} onClick={() => choose(o.value)}>
                {o.node}
              </motion.button>
            );
          })}
        </div>
      </motion.div>

      <ComboFx combo={combo} />
    </Screen>
  );
}
