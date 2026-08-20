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

/** La pirámide, de la cima a la base. Cada escalón es un trapecio. */
function Pyramid({
  children, onDrop, active,
}: {
  children: (t: Tier) => React.ReactNode;
  onDrop?: (t: Tier) => void;
  active?: boolean;
}) {
  const top = [...TIER_ORDER].reverse();
  return (
    <div className="pyramid">
      <div className="pyr-apex" />
      {top.map((t, i) => {
        const info = TIERS[t];
        // la cima es la más angosta; cada escalón hacia abajo gana ancho
        const width = 46 + i * 13.5;
        return (
          <motion.button
            key={t}
            type="button"
            className={`pyr-step ${active ? 'hot' : ''}`}
            style={{ width: `${width}%`, background: info.color, color: info.ink }}
            whileTap={onDrop ? { scale: 0.985 } : undefined}
            onClick={() => onDrop?.(t)}
            aria-label={`Nivel ${info.label}`}
          >
            <span className="pyr-name">{info.label}</span>
            {children(t)}
          </motion.button>
        );
      })}
    </div>
  );
}

function SpeciesPicker({ onExit, onPick }: { onExit: () => void; onPick: (s: Species) => void }) {
  return (
    <Screen k="pyr-pick">
      <TopBar title="Arma la Pirámide" sub="Elige con qué portafolio jugar" onBack={onExit} />

      <div className="card stack" style={{ gap: 12 }}>
        <Pyramid>{() => null}</Pyramid>
        <div className="stack" style={{ gap: 9 }}>
          {[...TIER_ORDER].reverse().map((t) => (
            <div key={t} className="pyr-legend">
              <span className="pyr-swatch" style={{ background: TIERS[t].color }} />
              <div className="grow">
                <div style={{ fontSize: 12.5, fontWeight: 900 }}>{TIERS[t].label}</div>
                <div className="hint">{TIERS[t].desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="stack">
        {(['perro', 'gato'] as Species[]).map((s) => (
          <motion.button key={s} className="card row" whileTap={{ scale: 0.97 }} style={{ gap: 14, textAlign: 'left' }}
            onClick={() => { sfx.whoosh(); onPick(s); }}>
            <div style={{ fontSize: 40 }}>{SPECIES_EMOJI[s]}</div>
            <div className="grow">
              <h3 style={{ fontSize: 19 }}>Portafolio {SPECIES_LABEL[s]}</h3>
              <div className="hint">{BRANDS.filter((b) => b.species === s).length} marcas por ubicar</div>
            </div>
            <div style={{ fontSize: 20, color: 'var(--ink-faint)' }}>›</div>
          </motion.button>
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
      burst(0.5, 0.5);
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
        <motion.div className="card center stack" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <div style={{ fontSize: 58 }}>{mistakes === 0 ? '🏆' : '🔺'}</div>
          <h1 style={{ fontSize: 23 }}>{mistakes === 0 ? '¡PIRÁMIDE PERFECTA!' : '¡PIRÁMIDE ARMADA!'}</h1>
          <div className="hint">Portafolio {SPECIES_LABEL[species]}</div>
          <div style={{ fontSize: 40, fontWeight: 900, color: 'var(--red)', fontFamily: 'Baloo 2' }}>
            <Counter to={score} /> <span style={{ fontSize: 16 }}>XP</span>
          </div>
          <span className="pill">❌ {mistakes} errores</span>
        </motion.div>

        <div className="card stack" style={{ gap: 12 }}>
          <h3 style={{ fontSize: 15 }}>Así queda el portafolio {SPECIES_LABEL[species].toLowerCase()}</h3>
          <Pyramid>
            {(t) => (
              <>
                {all.filter((b) => b.tier === t).map((b) => (
                  <LogoPlate key={b.id} brand={b} h={18} minW={78} />
                ))}
              </>
            )}
          </Pyramid>
          {[...TIER_ORDER].reverse().map((t) => (
            <div key={t} className="pyr-legend">
              <span className="pyr-swatch" style={{ background: TIERS[t].color }} />
              <div className="grow">
                <div style={{ fontSize: 12.5, fontWeight: 900 }}>
                  {TIERS[t].label} — {all.filter((b) => b.tier === t).map((b) => b.name).join(' · ') || '—'}
                </div>
                <div className="hint">{TIERS[t].desc}</div>
              </div>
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

      <div className="card">
        <Pyramid onDrop={drop} active={Boolean(sel)}>
          {(t) => (
            <>
              {placed[t].map((id) => {
                const b = all.find((x) => x.id === id)!;
                return (
                  <motion.div key={id} initial={{ scale: 0, rotate: -14 }} animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 16 }}>
                    <LogoPlate brand={b} h={17} minW={74} />
                  </motion.div>
                );
              })}
            </>
          )}
        </Pyramid>
      </div>

      <div className="card stack" style={{ gap: 10 }}>
        <div className="tiny">
          {sel
            ? `AHORA TOCA EL NIVEL DONDE VA ${all.find((b) => b.id === sel)!.name}`
            : 'TOCA UNA MARCA PARA EMPEZAR'}
        </div>
        <div className="row wrap" style={{ gap: 8, justifyContent: 'center' }}>
          {bank.map((id) => {
            const b = all.find((x) => x.id === id)!;
            return (
              <motion.div key={id} layout initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                <LogoPlate brand={b} h={24} minW={100}
                  selected={sel === id}
                  onPick={() => { setSel(sel === id ? null : id); sfx.select(); haptic(8); }} />
              </motion.div>
            );
          })}
        </div>
      </div>

      {toast}
    </Screen>
  );
}
