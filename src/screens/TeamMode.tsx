import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { brandById, SPECIES_LABEL } from '../data/brands';
import { TIERS } from '../data/tiers';
import { useRoom } from '../net/useRoom';
import { teamTotal } from '../game/teams';
import type { Team } from '../net/types';
import Podium from '../components/Podium';
import { Bar, BrandHero, Button, LogoPlate, Screen, TopBar } from '../components/UI';
import { burst } from '../components/fx';
import { sfx, haptic } from '../game/audio';
import { fmtTime, shuffle } from '../game/utils';

type Phase = 'brief' | 'work' | 'expo' | 'podium';

export default function TeamMode({ code, onExit, onFinish }: {
  code: string; onExit: () => void; onFinish: (r: { teamXp: number; podium: boolean }) => void;
}) {
  const { state, me, isHost, room } = useRoom(code);
  const [phase, setPhase] = useState<Phase>('brief');
  const [minutes, setMinutes] = useState(6);
  const [teamIdx, setTeamIdx] = useState(0);

  const teams = useMemo(() => Object.values(state?.teams ?? {}), [state]);
  const myTeam = me?.teamId ? state?.teams[me.teamId] : null;

  if (!state) {
    return <Screen k="tm-load"><TopBar title="Modo Equipos" onBack={onExit} /><div className="card center hint">Conectando con la sala…</div></Screen>;
  }

  if (phase === 'brief') {
    return (
      <Screen k="tm-brief">
        <TopBar title="Modo Equipos" sub={`${teams.length} equipos · sala ${code}`} onBack={onExit} />
        <div className="card card-tight hint">
          Cada equipo relaciona los ingredientes y beneficios de <b>todas sus fichas</b>, revisa las
          presentaciones y prepara su exposición. Luego pasan adelante y el facilitador califica.
        </div>

        {myTeam && (
          <div className="card stack" style={{ borderLeft: `6px solid ${myTeam.color}` }}>
            <div className="row">
              <div style={{ fontSize: 28 }}>{myTeam.emoji}</div>
              <div className="grow"><h3 style={{ fontSize: 18 }}>{myTeam.name}</h3><div className="tiny">Tus fichas</div></div>
            </div>
            <div className="row wrap" style={{ gap: 7 }}>
              {myTeam.cards.map((id) => {
                const b = brandById(id);
                return <LogoPlate key={id} logo={b.logo} name={b.name} color={b.color} ink={b.logoInk} h={22} minW={92} />;
              })}
            </div>
          </div>
        )}

        <div className="stack" style={{ gap: 8 }}>
          {teams.map((t) => (
            <div key={t.id} className="card card-tight row" style={{ gap: 10, borderLeft: `5px solid ${t.color}` }}>
              <div style={{ fontSize: 22 }}>{t.emoji}</div>
              <div className="grow">
                <div style={{ fontSize: 14, fontWeight: 900 }}>{t.name}</div>
                <div className="tiny">{t.cards.map((id) => brandById(id).name).join(' · ')}</div>
              </div>
              <span className="pill">{t.cards.length}</span>
            </div>
          ))}
        </div>

        {isHost ? (
          <div className="card stack">
            <div className="tiny">TIEMPO DE TRABAJO EN GRUPO</div>
            <div className="row wrap" style={{ gap: 8 }}>
              {[4, 6, 8, 10, 15].map((k) => (
                <button key={k} className={`chip ${minutes === k ? 'on' : ''}`} onClick={() => { setMinutes(k); sfx.select(); }}>{k} min</button>
              ))}
            </div>
            <Button variant="primary" onClick={() => { setPhase('work'); sfx.whoosh(); }}>⏱ Iniciar los {minutes} minutos</Button>
          </div>
        ) : (
          <div className="card center hint">El facilitador va a iniciar el tiempo. ¡Prepárense! 💪</div>
        )}
      </Screen>
    );
  }

  if (phase === 'work') {
    return <WorkTimer minutes={minutes} teams={teams} isHost={isHost} onBack={() => setPhase('brief')} onDone={() => setPhase('expo')} />;
  }

  if (phase === 'expo') {
    const t = teams[teamIdx];
    if (!t) { setPhase('podium'); return null; }
    return (
      <ExpoRound
        key={t.id}
        team={t}
        isHost={isHost}
        onBack={() => setPhase('brief')}
        onDone={async (score) => {
          await room.addScore(code, t.id, 'expoScore', score);
          if (teamIdx + 1 >= teams.length) { setPhase('podium'); }
          else { setTeamIdx(teamIdx + 1); sfx.levelUp(); }
        }}
      />
    );
  }

  const rows = [...teams].sort((a, b) => teamTotal(b) - teamTotal(a))
    .map((t) => ({ id: t.id, name: t.name, emoji: t.emoji, color: t.color, score: teamTotal(t), sub: `${t.cards.length} fichas expuestas` }));
  const myRank = myTeam ? rows.findIndex((r) => r.id === myTeam.id) : -1;

  return (
    <Screen k="tm-podium">
      <TopBar title="Podio de equipos" onBack={onExit} />
      <Podium rows={rows} title="🏆 ¡Resultados!" />
      <Button variant="primary" onClick={() => {
        onFinish({ teamXp: myTeam ? teamTotal(myTeam) * 20 : 0, podium: myRank >= 0 && myRank < 3 });
        onExit();
      }}>Terminar dinámica</Button>
    </Screen>
  );
}

/* ─────────── Cronómetro de trabajo ─────────── */
function WorkTimer({ minutes, teams, isHost, onDone, onBack }: {
  minutes: number; teams: Team[]; isHost: boolean; onDone: () => void; onBack: () => void;
}) {
  const total = minutes * 60;
  const [leftS, setLeftS] = useState(total);
  const [paused, setPaused] = useState(false);
  const fired = useRef(false);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => {
      setLeftS((s) => {
        if (s <= 1) { clearInterval(t); return 0; }
        if (s <= 10 || (s <= 60 && s % 10 === 0)) sfx.tick();
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [paused]);

  useEffect(() => {
    if (leftS === 0 && !fired.current) { fired.current = true; sfx.win(); burst(0.5, 0.4); }
  }, [leftS]);

  const danger = leftS <= 30;

  return (
    <Screen k="tm-work">
      <TopBar title="Trabajo en grupo" sub={`${teams.length} equipos`} onBack={onBack} />
      <motion.div className="card center stack" animate={danger ? { scale: [1, 1.03, 1] } : {}} transition={{ repeat: Infinity, duration: 1 }}>
        <div style={{ fontSize: 44 }}>{leftS === 0 ? '⏰' : '⏱'}</div>
        <div style={{ fontFamily: 'Baloo 2', fontSize: 66, fontWeight: 800, lineHeight: 1, color: danger ? 'var(--bad)' : 'var(--gold)' }}>
          {fmtTime(leftS)}
        </div>
        <Bar value={total - leftS} max={total} />
        <div className="hint">{leftS === 0 ? '¡Tiempo! Pasen a exponer.' : 'Relacionen sus fichas y preparen la exposición.'}</div>
      </motion.div>

      {isHost && (
        <>
          <div className="grid-2">
            <Button onClick={() => { setPaused(!paused); sfx.tap(); }}>{paused ? '▶ Reanudar' : '⏸ Pausar'}</Button>
            <Button onClick={() => { setLeftS(total); fired.current = false; sfx.tap(); }}>↺ Reiniciar</Button>
          </div>
          <Button variant="primary" onClick={() => { sfx.whoosh(); onDone(); }}>🎤 Pasar a la exposición</Button>
        </>
      )}
    </Screen>
  );
}

/* ─────────── Exposición calificada ─────────── */
function ExpoRound({ team, isHost, onDone, onBack }: {
  team: Team; isHost: boolean; onDone: (score: number) => void; onBack: () => void;
}) {
  /* Se pregunta una dupla al azar de cada ficha del equipo */
  const items = useMemo(
    () => shuffle(team.cards.flatMap((id) => {
      const b = brandById(id);
      return shuffle(b.pairs).slice(0, 2).map((p) => ({ brandId: id, ...p }));
    })),
    [team]
  );
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [reveal, setReveal] = useState(false);

  const it = items[i];
  const brand = brandById(it.brandId);

  const mark = (ok: boolean) => {
    haptic(ok ? [10, 40, 12] : [24, 60, 24]);
    if (ok) { setScore((s) => s + 1); sfx.correct(); burst(0.5, 0.5); } else sfx.wrong();
    setTimeout(() => {
      if (i + 1 >= items.length) onDone(score + (ok ? 1 : 0));
      else { setI(i + 1); setReveal(false); }
    }, 650);
  };

  return (
    <Screen k={`expo-${team.id}-${i}`}>
      <TopBar title={team.name} sub={`${i + 1} de ${items.length} · ${brand.name}`} onBack={onBack}
        right={<div className="pill">✅ {score}</div>} />
      <Bar value={i} max={items.length} thin />
      <BrandHero brand={brand} sub={`${SPECIES_LABEL[brand.species]} · ${TIERS[brand.tier].label}`} compact />

      <AnimatePresence mode="wait">
        <motion.div key={i} className="card center stack" style={{ minHeight: 155, justifyContent: 'center' }}
          initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -24 }}>
          <div style={{ fontSize: 40 }}>{it.icon}</div>
          <div className="tiny">INGREDIENTE</div>
          <h2 style={{ fontSize: 20, lineHeight: 1.3 }}>{it.feature}</h2>
          <div className="hint">Pregunta al equipo cuál es su beneficio</div>
        </motion.div>
      </AnimatePresence>

      <AnimatePresence>
        {reveal && (
          <motion.div className="card card-tight center" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }} style={{ borderLeft: '5px solid var(--ok)' }}>
            <div className="tiny">BENEFICIO CORRECTO</div>
            <div style={{ fontSize: 16, fontWeight: 900 }}>{it.benefit}</div>
          </motion.div>
        )}
      </AnimatePresence>

      {isHost ? (
        !reveal ? (
          <Button variant="gold" onClick={() => { setReveal(true); sfx.coin(); }}>👀 Ver respuesta correcta</Button>
        ) : (
          <div className="grid-2">
            <Button variant="gold" onClick={() => mark(true)}>✅ Acertaron</Button>
            <Button variant="danger" onClick={() => mark(false)}>❌ Fallaron</Button>
          </div>
        )
      ) : (
        <div className="card center hint">El facilitador está calificando. ¡Atentos! 🎤</div>
      )}
    </Screen>
  );
}
