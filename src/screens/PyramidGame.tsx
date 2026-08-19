import { motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { BRANDS, SPECIES_EMOJI, SPECIES_LABEL } from '../data/brands';
import type { Species } from '../data/brands';
import { TIERS, TIER_ORDER } from '../data/tiers';
import type { Tier } from '../data/tiers';
import { Bar, Button, Counter, LogoPlate, Screen, TopBar, useToast } from '../components/UI';
import { burst, bigWin } from '../components/fx';
import { sfx, haptic } from '../game/audio';
import { shuffle } from '../game/utils';

export default function PyramidGame({
  onExit, onFinish,
}: { onExit: () => void; onFinish: (r: { xp: number; perfect: boolean }) => void }) {
  const [species, setSpecies] = useState<Species | null>(null);
  if (!species) return <SpeciesPicker onExit={onExit} onPick={setSpecies} />;
  return <Board species={species} onExit={() => setSpecies(null)} onFinish={onFinish} />;
}

function SpeciesPicker({ onExit, onPick }: { onExit: () => void; onPick: (s: Species) => void }) {
  return (
    <Screen k="pyr-pick">
      <TopBar title="Arma la Pirámide" sub="Elige con qué portafolio jugar" onBack={onExit} />
      <div className="card card-tight hint">
        Ubica cada marca en su nivel, desde la base (Mainstream) hasta la cima (Holístico).
      </div>
      <div className="stack">
        {(['perro', 'gato'] as Species[]).map((s) => (
          <motion.button key={s} className="card row" whileTap={{ scale: 0.97 }} style={{ gap: 14, textAlign: 'left' }}
            onClick={() => { sfx.whoosh(); onPick(s); }}>
            <div style={{ fontSize: 44 }}>{SPECIES_EMOJI[s]}</div>
            <div className="grow">
              <h3 style={{ fontSize: 19 }}>Portafolio {SPECIES_LABEL[s]}</h3>
              <div className="hint">{BRANDS.filter((b) => b.species === s).length} marcas por ubicar</div>
            </div>
            <div style={{ fontSize: 22, opacity: .5 }}>›</div>
          </motion.button>
        ))}
      </div>
      <div className="card stack" style={{ gap: 9 }}>
        <h3 style={{ fontSize: 15 }}>Los 5 niveles</h3>
        {[...TIER_ORDER].reverse().map((t) => (
          <div key={t} className="row" style={{ alignItems: 'flex-start', gap: 9 }}>
            <span className="pyr-label" style={{ background: TIERS[t].color, color: TIERS[t].ink, minWidth: 104, textAlign: 'center' }}>
              {TIERS[t].label}
            </span>
            <div className="hint grow">{TIERS[t].desc}</div>
          </div>
        ))}
      </div>
    </Screen>
  );
}

function Board({ species, onExit, onFinish }: { species: Species; onExit: () => void; onFinish: (r: { xp: number; perfect: boolean }) => void }) {
  const all = useMemo(() => BRANDS.filter((b) => b.species === species), [species]);
  const [bank, setBank] = useState<string[]>(() => shuffle(all.map((b) => b.id)));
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
    const brand = all.find((b) => b.id === sel)!;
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
        const xp = Math.max(250, 900 + (mistakes === 0 ? 400 : 0) - mistakes * 45);
        setScore(xp); setDone(true); bigWin(); sfx.win();
        onFinish({ xp, perfect: mistakes === 0 });
      }
    } else {
      setMistakes((m) => m + 1);
      sfx.wrong(); haptic([24, 50, 24]);
      show(`${brand.name} no va en ${TIERS[tier].label}`, 'bad');
    }
  };

  if (done) {
    return (
      <Screen k="pyr-res">
        <TopBar title="Pirámide completa" onBack={onExit} />
        <motion.div className="card center stack" initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <div style={{ fontSize: 62 }}>{mistakes === 0 ? '🏆' : '🔺'}</div>
          <h1 style={{ fontSize: 24 }}>{mistakes === 0 ? '¡PIRÁMIDE PERFECTA!' : '¡PIRÁMIDE ARMADA!'}</h1>
          <div className="hint">Portafolio {SPECIES_LABEL[species]}</div>
          <div style={{ fontSize: 42, fontWeight: 900, color: 'var(--gold)' }}>
            <Counter to={score} /> <span style={{ fontSize: 17 }}>XP</span>
          </div>
          <span className="pill">❌ {mistakes} errores</span>
        </motion.div>
        <div className="card stack" style={{ gap: 10 }}>
          <h3 style={{ fontSize: 15 }}>Cómo queda el portafolio</h3>
          {[...TIER_ORDER].reverse().map((t) => (
            <div key={t} className="stack" style={{ gap: 5 }}>
              <span className="pyr-label" style={{ background: TIERS[t].color, color: TIERS[t].ink, alignSelf: 'flex-start' }}>
                {TIERS[t].label}
              </span>
              <div style={{ fontSize: 12.5, fontWeight: 900 }}>
                {all.filter((b) => b.tier === t).map((b) => b.name).join(' · ') || '—'}
              </div>
              <div className="hint">{TIERS[t].desc}</div>
            </div>
          ))}
        </div>
        <Button variant="primary" onClick={onExit}>Volver</Button>
      </Screen>
    );
  }

  return (
    <Screen k="pyr">
      <TopBar title={`Pirámide ${SPECIES_LABEL[species]}`} sub={`${all.length - bank.length}/${all.length} ubicadas`} onBack={onExit}
        right={<div className="pill">❌ {mistakes}</div>} />
      <Bar value={all.length - bank.length} max={all.length} thin />
      <div className="hint center">Toca una marca y luego el <b>nivel</b> al que pertenece.</div>

      <div className="card card-tight">
        <div className="pyr">
          {TIER_ORDER.map((t, i) => {
            const info = TIERS[t];
            return (
              <motion.button
                key={t}
                className={`pyr-row pyr-slab ${sel ? 'hot' : ''}`}
                style={{ width: `${100 - i * 9}%`, background: info.color, marginTop: 9 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => drop(t)}
              >
                <span className="pyr-label" style={{ background: 'rgba(0,0,0,.22)', color: info.ink }}>
                  {info.emoji} {info.label}
                </span>
                {placed[t].map((id) => {
                  const b = all.find((x) => x.id === id)!;
                  return (
                    <motion.div key={id} initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 16 }}>
                      <LogoPlate logo={b.logo} name={b.name} color={b.color} ink={b.logoInk} h={24} minW={92} />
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
            const b = all.find((x) => x.id === id)!;
            return (
              <motion.button key={id} layout whileTap={{ scale: 0.93 }}
                initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                style={{ borderRadius: 13, outline: sel === id ? '4px solid var(--gold)' : 'none', padding: 0, background: 'none' }}
                onClick={() => { setSel(sel === id ? null : id); sfx.select(); haptic(8); }}>
                <LogoPlate logo={b.logo} name={b.name} color={b.color} ink={b.logoInk} h={26} minW={100} />
              </motion.button>
            );
          })}
        </div>
        {sel && <div className="tiny center">Ahora toca el nivel donde va <b>{all.find((b) => b.id === sel)!.name}</b></div>}
      </div>

      {toast}
    </Screen>
  );
}
