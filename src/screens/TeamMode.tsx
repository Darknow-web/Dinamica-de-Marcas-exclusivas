import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { BRANDS, TIERS } from '../data/brands';
import { Bar, Button, Screen, TopBar, LogoPlate } from '../components/UI';
import { bigWin, burst } from '../components/fx';
import { sfx, haptic } from '../game/audio';
import { shuffle, fmtTime } from '../game/utils';

type Phase = 'setup' | 'assign' | 'work' | 'expo' | 'podium';

interface Team { name: string; brandId: string; score: number }

const TEAM_NAMES = ['Equipo Rojo', 'Equipo Amarillo', 'Equipo Azul', 'Equipo Verde', 'Equipo Naranja', 'Equipo Morado'];

export default function TeamMode({ onExit }: { onExit: () => void }) {
  const [phase, setPhase] = useState<Phase>('setup');
  const [n, setN] = useState(3);
  const [minutes, setMinutes] = useState(5);
  const [teams, setTeams] = useState<Team[]>([]);
  const [expoTeam, setExpoTeam] = useState(0);

  const start = () => {
    const picked = shuffle(BRANDS).slice(0, n);
    setTeams(picked.map((b, i) => ({ name: TEAM_NAMES[i], brandId: b.id, score: 0 })));
    sfx.levelUp();
    setPhase('assign');
  };

  if (phase === 'setup') {
    return (
      <Screen k="tm-setup">
        <TopBar title="Modo Equipos" sub="La dinámica de cartillas, ahora digital" onBack={onExit} />
        <div className="card card-tight hint">
          Igual que siempre: se forman grupos, cada uno recibe una marca, ordenan sus características y beneficios,
          y luego <b>exponen adelante</b> mientras tú marcas si están bien o mal. ✍️
        </div>

        <div className="card stack">
          <div className="tiny">¿CUÁNTOS GRUPOS?</div>
          <div className="row wrap" style={{ gap: 8 }}>
            {[2, 3, 4, 5, 6].map((k) => (
              <button key={k} className={`chip ${n === k ? 'on' : ''}`} style={{ minWidth: 46 }}
                onClick={() => { setN(k); sfx.select(); }}>{k}</button>
            ))}
          </div>

          <div className="tiny" style={{ marginTop: 6 }}>TIEMPO PARA TRABAJAR EN GRUPO</div>
          <div className="row wrap" style={{ gap: 8 }}>
            {[3, 5, 8, 10, 15].map((k) => (
              <button key={k} className={`chip ${minutes === k ? 'on' : ''}`} style={{ minWidth: 56 }}
                onClick={() => { setMinutes(k); sfx.select(); }}>{k} min</button>
            ))}
          </div>
        </div>

        <Button variant="primary" onClick={start}>🎲 Sortear marcas y empezar</Button>
      </Screen>
    );
  }

  if (phase === 'assign') {
    return (
      <Screen k="tm-assign">
        <TopBar title="Marcas asignadas" sub="Muestra esta pantalla a los grupos" onBack={() => setPhase('setup')} />
        <div className="stack" style={{ gap: 9 }}>
          {teams.map((t, i) => {
            const b = BRANDS.find((x) => x.id === t.brandId)!;
            return (
              <motion.div key={t.name} className="brand-hero"
                initial={{ opacity: 0, scale: 0.85, rotate: -4 }} animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ delay: i * 0.12, type: 'spring', stiffness: 240, damping: 16 }}
                style={{ background: `linear-gradient(120deg, ${b.color}, ${b.color2})` }}>
                <LogoPlate logo={b.logo} name={b.name} onDark={b.logoOnDark} h={30} minW={106} />
                <div className="grow" style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: 900, fontSize: 16, color: '#fff', textShadow: '0 1px 5px rgba(0,0,0,.5)' }}>{t.name}</div>
                  <div style={{ fontSize: 11.5, fontWeight: 800, color: '#fff', opacity: 0.92 }}>
                    {b.name} · {TIERS[b.tier].label}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
        <div className="card card-tight hint">
          Cada grupo debe relacionar las <b>6 características</b> de su marca con sus <b>6 beneficios</b>,
          identificar sus <b>presentaciones</b> y preparar un mini role play con el protocolo de venta.
        </div>
        <Button variant="primary" onClick={() => { sfx.whoosh(); setPhase('work'); }}>⏱ Iniciar los {minutes} minutos</Button>
      </Screen>
    );
  }

  if (phase === 'work') return <WorkTimer minutes={minutes} onDone={() => setPhase('expo')} onBack={() => setPhase('assign')} teams={teams} />;

  if (phase === 'expo') {
    const t = teams[expoTeam];
    const b = BRANDS.find((x) => x.id === t.brandId)!;
    return (
      <ExpoRound
        key={t.name}
        teamName={t.name}
        brandId={t.brandId}
        onBack={() => setPhase('assign')}
        onDone={(score) => {
          setTeams((prev) => prev.map((x, i) => (i === expoTeam ? { ...x, score } : x)));
          if (expoTeam + 1 >= teams.length) { setPhase('podium'); bigWin(); sfx.win(); }
          else { setExpoTeam(expoTeam + 1); sfx.levelUp(); }
        }}
        brandName={b.name}
      />
    );
  }

  const podium = [...teams].sort((a, b) => b.score - a.score);
  return (
    <Screen k="tm-podium">
      <TopBar title="Podio final" onBack={onExit} />
      <div className="center stack" style={{ gap: 4 }}>
        <div style={{ fontSize: 60 }}>🏆</div>
        <h1 style={{ fontSize: 26 }}>¡{podium[0].name}!</h1>
        <div className="hint">Ganador de la dinámica</div>
      </div>
      <div className="stack" style={{ gap: 8 }}>
        {podium.map((t, i) => {
          const b = BRANDS.find((x) => x.id === t.brandId)!;
          return (
            <motion.div key={t.name} className="card card-tight row"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              style={{ gap: 10, borderLeft: `5px solid ${b.color}` }}>
              <div style={{ fontSize: 22, minWidth: 32, textAlign: 'center' }}>{['🥇', '🥈', '🥉'][i] ?? i + 1}</div>
              <div className="grow">
                <div style={{ fontWeight: 900, fontSize: 15 }}>{t.name}</div>
                <div className="tiny">{b.name}</div>
              </div>
              <div className="pill">✅ {t.score}/6</div>
            </motion.div>
          );
        })}
      </div>
      <Button variant="primary" onClick={onExit}>Terminar dinámica</Button>
    </Screen>
  );
}

/* ---------------- Cronómetro de trabajo en grupo ---------------- */
function WorkTimer({ minutes, onDone, onBack, teams }: {
  minutes: number; onDone: () => void; onBack: () => void; teams: Team[];
}) {
  const total = minutes * 60;
  const [left, setLeft] = useState(total);
  const [paused, setPaused] = useState(false);
  const fired = useRef(false);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => {
      setLeft((s) => {
        if (s <= 1) { clearInterval(t); return 0; }
        if (s <= 10 || (s <= 60 && s % 10 === 0)) sfx.tick();
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [paused]);

  useEffect(() => {
    if (left === 0 && !fired.current) { fired.current = true; sfx.win(); burst(0.5, 0.4); }
  }, [left]);

  const danger = left <= 30;

  return (
    <Screen k="tm-work">
      <TopBar title="Trabajo en grupo" sub={`${teams.length} equipos`} onBack={onBack} />
      <motion.div className="card center stack" animate={danger ? { scale: [1, 1.03, 1] } : {}} transition={{ repeat: Infinity, duration: 1 }}>
        <div style={{ fontSize: 44 }}>{left === 0 ? '⏰' : '⏱'}</div>
        <div style={{ fontFamily: 'Baloo 2', fontSize: 68, fontWeight: 800, lineHeight: 1, color: danger ? 'var(--bad)' : 'var(--sp-yellow)' }}>
          {fmtTime(left)}
        </div>
        <Bar value={total - left} max={total} />
        <div className="hint">{left === 0 ? '¡Tiempo! Pasen a exponer.' : 'Los grupos ordenan sus características y beneficios.'}</div>
      </motion.div>

      <div className="grid-2">
        <Button onClick={() => { setPaused(!paused); sfx.tap(); }}>{paused ? '▶ Reanudar' : '⏸ Pausar'}</Button>
        <Button onClick={() => { setLeft(total); fired.current = false; sfx.tap(); }}>↺ Reiniciar</Button>
      </div>
      <Button variant="primary" onClick={() => { sfx.whoosh(); onDone(); }}>🎤 Pasar a la exposición</Button>
    </Screen>
  );
}

/* ---------------- Exposición: el facilitador califica ---------------- */
function ExpoRound({ teamName, brandId, brandName, onDone, onBack }: {
  teamName: string; brandId: string; brandName: string; onDone: (score: number) => void; onBack: () => void;
}) {
  const brand = BRANDS.find((b) => b.id === brandId)!;
  const shuffled = useMemo(() => shuffle(brand.pairs.map((_, i) => i)), [brand]);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [reveal, setReveal] = useState(false);

  const p = brand.pairs[shuffled[i]];

  const mark = (ok: boolean) => {
    haptic(ok ? [10, 40, 12] : [24, 60, 24]);
    if (ok) { setScore((s) => s + 1); sfx.correct(); burst(0.5, 0.5); } else sfx.wrong();
    setTimeout(() => {
      if (i + 1 >= shuffled.length) onDone(score + (ok ? 1 : 0));
      else { setI(i + 1); setReveal(false); }
    }, 700);
  };

  return (
    <Screen k={`expo-${teamName}-${i}`}>
      <TopBar title={teamName} sub={`Expone: ${brandName} · ${i + 1}/6`} onBack={onBack}
        right={<div className="pill">✅ {score}</div>} />
      <Bar value={i} max={shuffled.length} thin />

      <div className="brand-hero" style={{ background: `linear-gradient(120deg, ${brand.color}, ${brand.color2})`, padding: 10 }}>
        <LogoPlate logo={brand.logo} name={brand.name} onDark={brand.logoOnDark} h={26} minW={96} />
        <div className="grow" style={{ fontSize: 11.5, fontWeight: 800, color: '#fff', textShadow: '0 1px 4px rgba(0,0,0,.5)' }}>
          Pregunta al grupo por el beneficio de esta característica
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={i} className="card center stack" style={{ minHeight: 150, justifyContent: 'center' }}
          initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -24 }}>
          <div style={{ fontSize: 40 }}>{p.icon}</div>
          <div className="tiny">CARACTERÍSTICA</div>
          <h2 style={{ fontSize: 20, lineHeight: 1.3 }}>{p.feature}</h2>
        </motion.div>
      </AnimatePresence>

      <AnimatePresence>
        {reveal && (
          <motion.div className="card card-tight center" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }} style={{ borderLeft: '5px solid var(--ok)' }}>
            <div className="tiny">BENEFICIO CORRECTO</div>
            <div style={{ fontSize: 16, fontWeight: 900 }}>{p.benefit}</div>
          </motion.div>
        )}
      </AnimatePresence>

      {!reveal ? (
        <Button variant="gold" onClick={() => { setReveal(true); sfx.coin(); }}>👀 Ver respuesta correcta</Button>
      ) : (
        <div className="grid-2">
          <Button variant="gold" onClick={() => mark(true)}>✅ Acertaron</Button>
          <Button onClick={() => mark(false)} style={{ background: 'linear-gradient(180deg,#FF6B6B,#D62828)', color: '#fff' }}>❌ Fallaron</Button>
        </div>
      )}
    </Screen>
  );
}
