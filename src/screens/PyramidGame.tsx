import { motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { BRANDS, TIERS } from '../data/brands';
import type { Tier } from '../data/brands';
import { Button, Screen, TopBar, useToast, Counter, Bar } from '../components/UI';
import { burst, bigWin } from '../components/fx';
import { sfx, haptic } from '../game/audio';
import { shuffle } from '../game/utils';

const ORDER: Tier[] = ['mainstream', 'premium', 'superpremium', 'natural', 'holistico'];

export default function PyramidGame({
  onExit, onFinish,
}: { onExit: () => void; onFinish: (r: { xp: number; perfect: boolean }) => void }) {
  const pool = useMemo(() => shuffle(BRANDS.map((b) => b.id)), []);
  const [bank, setBank] = useState<string[]>(pool);
  const [placed, setPlaced] = useState<Record<Tier, string[]>>({
    mainstream: [], premium: [], superpremium: [], natural: [], holistico: [],
  });
  const [sel, setSel] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [done, setDone] = useState(false);
  const [score, setScore] = useState(0);
  const { toast, show } = useToast();

  const drop = (tier: Tier) => {
    if (!sel || done) return;
    const brand = BRANDS.find((b) => b.id === sel)!;
    haptic(10);
    if (brand.tier === tier) {
      setPlaced((p) => ({ ...p, [tier]: [...p[tier], brand.id] }));
      const nb = bank.filter((x) => x !== brand.id);
      setBank(nb);
      setSel(null);
      sfx.correct();
      burst(0.5, 0.55);
      show(`${brand.name} → ${TIERS[tier].label} ✅`, 'ok');
      if (nb.length === 0) {
        const xp = 900 + (mistakes === 0 ? 400 : 0) - mistakes * 40;
        const final = Math.max(200, xp);
        setScore(final);
        setDone(true);
        bigWin();
        sfx.win();
        onFinish({ xp: final, perfect: mistakes === 0 });
      }
    } else {
      setMistakes((m) => m + 1);
      sfx.wrong();
      haptic([24, 50, 24]);
      show(`${brand.name} no va en ${TIERS[tier].label}`, 'bad');
    }
  };

  if (done) {
    return (
      <Screen k="pyr-res">
        <TopBar title="Pirámide completa" onBack={onExit} />
        <motion.div className="card center stack" initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <div style={{ fontSize: 64 }}>{mistakes === 0 ? '🏆' : '🔺'}</div>
          <h1 style={{ fontSize: 25 }}>{mistakes === 0 ? '¡PIRÁMIDE PERFECTA!' : '¡PIRÁMIDE ARMADA!'}</h1>
          <div style={{ fontSize: 42, fontWeight: 900, color: 'var(--sp-yellow)' }}>
            <Counter to={score} /> <span style={{ fontSize: 17 }}>XP</span>
          </div>
          <span className="pill">❌ {mistakes} errores</span>
        </motion.div>
        <div className="card stack">
          <h3 style={{ fontSize: 15 }}>La pirámide nutricional</h3>
          {[...ORDER].reverse().map((t) => (
            <div key={t} className="row" style={{ gap: 8, alignItems: 'flex-start' }}>
              <span className="pyr-label" style={{ background: TIERS[t].color, color: TIERS[t].text, minWidth: 96, textAlign: 'center' }}>
                {TIERS[t].label}
              </span>
              <div className="grow">
                <div style={{ fontSize: 12.5, fontWeight: 900 }}>
                  {BRANDS.filter((b) => b.tier === t).map((b) => b.name).join(' · ')}
                </div>
                <div className="hint">{TIERS[t].desc}</div>
              </div>
            </div>
          ))}
        </div>
        <Button variant="primary" onClick={onExit}>Volver al menú</Button>
      </Screen>
    );
  }

  return (
    <Screen k="pyr">
      <TopBar title="Arma la Pirámide" sub={`${9 - bank.length}/9 marcas ubicadas`} onBack={onExit}
        right={<div className="pill">❌ {mistakes}</div>} />
      <Bar value={9 - bank.length} max={9} thin />

      <div className="hint center">
        Toca una marca y luego el <b>nivel</b> al que pertenece. De abajo (Mainstream) hacia arriba (Holístico).
      </div>

      <div className="card card-tight">
        <div className="pyr">
          {ORDER.map((t, i) => {
            const width = 100 - i * 9;
            return (
              <motion.button
                key={t}
                className={`pyr-row ${sel ? 'hot' : ''}`}
                style={{ width: `${width}%`, background: `${TIERS[t].color}22` }}
                whileTap={{ scale: 0.98 }}
                onClick={() => drop(t)}
              >
                <span className="pyr-label" style={{ background: TIERS[t].color, color: TIERS[t].text }}>
                  {TIERS[t].label}
                </span>
                {placed[t].map((id) => {
                  const b = BRANDS.find((x) => x.id === id)!;
                  return (
                    <motion.div key={id} className={`brand-chip ${b.logoOnDark ? 'dark' : ''}`}
                      initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 16 }}>
                      <img src={b.logo} alt={b.name} />
                    </motion.div>
                  );
                })}
              </motion.button>
            );
          })}
        </div>
      </div>

      <div className="card card-tight stack" style={{ gap: 8 }}>
        <div className="tiny">MARCAS POR UBICAR</div>
        <div className="row wrap" style={{ gap: 8, justifyContent: 'center' }}>
          {bank.map((id) => {
            const b = BRANDS.find((x) => x.id === id)!;
            const dark = b.logoOnDark;
            return (
              <motion.button key={id}
                layout
                className={`brand-chip ${sel === id ? 'sel' : ''} ${dark ? 'dark' : ''}`}
                initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                onClick={() => { setSel(sel === id ? null : id); sfx.select(); haptic(8); }}>
                <img src={b.logo} alt={b.name} />
              </motion.button>
            );
          })}
        </div>
        {sel && <div className="tiny center">Ahora toca el nivel donde va <b>{BRANDS.find((b) => b.id === sel)!.name}</b></div>}
      </div>

      {toast}
    </Screen>
  );
}
