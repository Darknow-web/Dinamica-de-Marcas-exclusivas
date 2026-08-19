import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { CASES, PROTOCOL } from '../data/roleplay';
import type { Case } from '../data/roleplay';
import { brandById } from '../data/brands';
import { Button, Screen, TopBar, Counter, LogoPlate } from '../components/UI';
import { burst, bigWin } from '../components/fx';
import { sfx, haptic } from '../game/audio';
import { shuffle } from '../game/utils';

export default function RolePlay({
  onExit, onFinish,
}: { onExit: () => void; onFinish: (r: { xp: number; perfect: boolean }) => void }) {
  const [caso, setCaso] = useState<Case | null>(null);
  if (!caso) return <CasePicker onExit={onExit} onPick={setCaso} />;
  return <Play caso={caso} onExit={() => setCaso(null)} onFinish={onFinish} />;
}

function CasePicker({ onExit, onPick }: { onExit: () => void; onPick: (c: Case) => void }) {
  return (
    <Screen k="rp-pick">
      <TopBar title="Role Play de Venta" sub="Elige tu cliente" onBack={onExit} />
      <div className="card card-tight stack" style={{ gap: 8 }}>
        <div className="hint">
          Atiende al cliente siguiendo los <b>6 pasos del protocolo</b> y conecta su necesidad con la
          <b> característica y el beneficio</b> de la marca correcta.
        </div>
        <div className="row wrap" style={{ gap: 6 }}>
          {PROTOCOL.map((p) => <span key={p.key} className="pill" style={{ fontSize: 11 }}>{p.icon} {p.label}</span>)}
        </div>
      </div>
      <div className="stack" style={{ gap: 9 }}>
        {CASES.map((c, i) => (
          <motion.button key={c.id} className="card card-tight row" style={{ textAlign: 'left', gap: 12 }}
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            whileTap={{ scale: 0.97 }} onClick={() => { sfx.whoosh(); onPick(c); }}>
            <div style={{ fontSize: 38 }}>{c.avatar}</div>
            <div className="grow" style={{ minWidth: 0 }}>
              <h3 style={{ fontSize: 16 }}>{c.client}</h3>
              <div className="hint">{c.need}</div>
            </div>
            <div style={{ fontSize: 20, opacity: 0.5 }}>›</div>
          </motion.button>
        ))}
      </div>
    </Screen>
  );
}

function Play({ caso, onExit, onFinish }: { caso: Case; onExit: () => void; onFinish: (r: { xp: number; perfect: boolean }) => void }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const [firstTry, setFirstTry] = useState(0);
  const [tries, setTries] = useState(0);
  const [done, setDone] = useState(false);
  const [score, setScore] = useState(0);
  const [opts] = useState(() => caso.steps.map((s) => shuffle(s.options.map((_, k) => k))));

  const step = caso.steps[i];
  const brand = brandById(caso.brandId);

  const choose = (k: number) => {
    if (picked !== null) return;
    setPicked(k);
    setTries((t) => t + 1);
    const ok = step.options[k].ok;
    haptic(ok ? [10, 40, 12] : [24, 60, 24]);
    if (ok) {
      setRight((r) => r + 1);
      if (tries === i) setFirstTry((f) => f + 1);
      sfx.correct();
      burst(0.5, 0.5);
    } else {
      sfx.wrong();
    }
  };

  const next = () => {
    if (i + 1 >= caso.steps.length) {
      const perfect = firstTry === caso.steps.length;
      const xp = right * 180 + (perfect ? 500 : 0);
      setScore(xp);
      setDone(true);
      bigWin();
      sfx.win();
      onFinish({ xp, perfect });
    } else {
      sfx.levelUp();
      setI(i + 1);
      setPicked(null);
    }
  };

  if (done) {
    return (
      <Screen k="rp-res">
        <TopBar title="Cierre del caso" onBack={onExit} />
        <motion.div className="card center stack" initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <div style={{ fontSize: 60 }}>{firstTry === caso.steps.length ? '⭐' : '🎭'}</div>
          <h1 style={{ fontSize: 23 }}>
            {firstTry === caso.steps.length ? '¡ATENCIÓN PERFECTA!' : '¡CASO CERRADO!'}
          </h1>
          <div className="hint">{caso.client} · {brand.name}</div>
          <div style={{ fontSize: 40, fontWeight: 900, color: 'var(--sp-yellow)' }}>
            <Counter to={score} /> <span style={{ fontSize: 16 }}>XP</span>
          </div>
          <span className="pill">🎯 {firstTry}/{caso.steps.length} pasos al primer intento</span>
        </motion.div>

        <div className="card stack" style={{ gap: 10 }}>
          <h3 style={{ fontSize: 15 }}>La marca de este caso</h3>
          <div className="brand-hero" style={{ background: `linear-gradient(120deg, ${brand.color}, ${brand.color2})`, padding: 10 }}>
            <LogoPlate logo={brand.logo} name={brand.name} onDark={brand.logoOnDark} h={26} minW={96} />
            <div className="grow" style={{ fontSize: 11, fontWeight: 800, color: '#fff', textShadow: '0 1px 4px rgba(0,0,0,.5)' }}>
              {brand.tagline}
            </div>
          </div>
          {brand.pairs.slice(0, 4).map((p, k) => (
            <div key={k} className="row" style={{ alignItems: 'flex-start', gap: 8 }}>
              <span style={{ fontSize: 17 }}>{p.icon}</span>
              <div><div style={{ fontSize: 12.5, fontWeight: 900 }}>{p.feature}</div><div className="hint">→ {p.benefit}</div></div>
            </div>
          ))}
        </div>

        <Button variant="primary" onClick={onExit}>Atender otro cliente</Button>
      </Screen>
    );
  }

  return (
    <Screen k={`rp-${i}`}>
      <TopBar title={caso.client} sub={`Paso ${i + 1}/6 · ${PROTOCOL[i].label}`} onBack={onExit}
        right={<div className="pill">{step.icon}</div>} />

      <div className="stepper">
        {caso.steps.map((_, k) => <i key={k} className={k < i ? 'done' : k === i ? 'now' : ''} />)}
      </div>

      <motion.div className="card card-tight row" initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} style={{ gap: 10 }}>
        <motion.div style={{ fontSize: 40 }} animate={{ rotate: [0, -5, 5, 0] }} transition={{ repeat: Infinity, duration: 3 }}>
          {caso.avatar}
        </motion.div>
        <div className="grow">
          <div className="tiny">NECESIDAD DEL CLIENTE</div>
          <div style={{ fontSize: 13, fontWeight: 800 }}>{caso.need}</div>
        </div>
      </motion.div>

      <AnimatePresence mode="wait">
        <motion.h3 key={i} style={{ fontSize: 17, lineHeight: 1.35 }}
          initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }}>
          {step.prompt}
        </motion.h3>
      </AnimatePresence>

      <div className="stack" style={{ gap: 9 }}>
        {opts[i].map((k) => {
          const o = step.options[k];
          const cls = picked === null ? 'opt' : o.ok ? 'opt ok' : k === picked ? 'opt bad' : 'opt';
          return (
            <motion.button key={k} className={cls} whileTap={{ scale: 0.98 }} onClick={() => choose(k)}>
              {o.text}
              {picked !== null && (o.ok || k === picked) && (
                <motion.span className="why" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                  {o.ok ? '✅ ' : '⚠️ '}{o.why}
                </motion.span>
              )}
            </motion.button>
          );
        })}
      </div>

      {picked !== null && (
        <Button variant="primary" onClick={next}>
          {i + 1 >= caso.steps.length ? 'Ver resultado' : `Siguiente: ${PROTOCOL[i + 1].label} ${PROTOCOL[i + 1].icon}`}
        </Button>
      )}
    </Screen>
  );
}
