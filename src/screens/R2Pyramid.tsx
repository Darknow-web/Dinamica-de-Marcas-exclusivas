import { motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { BRANDS, SPECIES_EMOJI, SPECIES_LABEL } from '../data/brands';
import type { Species } from '../data/brands';
import { TIERS, TIER_ORDER } from '../data/tiers';
import type { Tier } from '../data/tiers';
import { Emblem } from '../components/Emblem';
import LiveScores from '../components/LiveScores';
import { Bar, Button, LogoPlate, Screen, TopBar, useToast } from '../components/UI';
import { burst, bigWin } from '../components/fx';
import { sfx, haptic } from '../game/audio';
import { scorePyramid } from '../game/scoring';
import { playingTeams } from '../game/teams';
import { shuffle, fmtTime } from '../game/utils';
import { room } from '../net/room';
import { myUid } from '../net/useRoom';
import type { RoomState } from '../net/types';

const LIMIT = 150;

/** Los grupos alternan portafolio para que no se copien */
export const speciesForTeam = (i: number): Species => (i % 2 === 0 ? 'perro' : 'gato');

/** La pirámide, dibujada de la cima a la base */
function Pyramid({ children, onDrop, active }: {
  children: (t: Tier) => React.ReactNode;
  onDrop?: (t: Tier) => void;
  active?: boolean;
}) {
  return (
    <div className="pyramid">
      <div className="pyr-apex" />
      {[...TIER_ORDER].reverse().map((t, i) => {
        const info = TIERS[t];
        return (
          <motion.button key={t} type="button" className={`pyr-step ${active ? 'hot' : ''}`}
            style={{ width: `${46 + i * 13.5}%`, background: info.color, color: info.ink }}
            whileTap={onDrop ? { scale: 0.985 } : undefined}
            onClick={() => onDrop?.(t)} aria-label={`Nivel ${info.label}`}>
            <span className="pyr-name">{info.label}</span>
            {children(t)}
          </motion.button>
        );
      })}
    </div>
  );
}

export default function R2Pyramid({ state, onExit }: { state: RoomState; onExit: () => void }) {
  const me = state.players[myUid];
  const isHost = state.hostUid === myUid;
  const myTeam = me?.teamId ? state.teams[me.teamId] : null;
  const soyLider = myTeam?.leaders?.r2 === myUid;

  const { toast, show } = useToast();
  const [sel, setSel] = useState<string | null>(null);
  const [left, setLeft] = useState(LIMIT);

  const p = myTeam?.pyramid ?? null;
  const all = useMemo(() => (p ? BRANDS.filter((b) => b.species === p.species) : []), [p?.species]);
  const placedIds = useMemo(
    () => (p ? Object.values(p.placed).flatMap((x) => x ?? []) : []),
    [p?.placed],
  );
  const bank = useMemo(() => {
    if (!p || !myTeam) return [];
    return shuffle(all.map((b) => b.id)).filter((id) => !placedIds.includes(id));
  }, [all, placedIds, myTeam?.id]);

  useEffect(() => {
    if (!myTeam || myTeam.pyramid || !soyLider) return;
    const idx = Object.keys(state.teams).indexOf(myTeam.id);
    void room.set(state.code, `teams/${myTeam.id}/pyramid`, {
      species: speciesForTeam(idx), placed: {}, mistakes: 0, startedAt: Date.now(), finishedAt: null,
    });
  }, [myTeam, soyLider, state.code, state.teams]);

  useEffect(() => {
    if (!p || p.finishedAt) return;
    const t = setInterval(() => {
      setLeft(Math.max(0, LIMIT - Math.floor((Date.now() - p.startedAt) / 1000)));
    }, 500);
    return () => clearInterval(t);
  }, [p?.startedAt, p?.finishedAt]);

  const finish = async (final = p) => {
    if (!myTeam || !final || final.finishedAt) return;
    const done = { ...final, finishedAt: Date.now() };
    await room.set(state.code, `teams/${myTeam.id}/pyramid`, done);
    await room.set(state.code, `teams/${myTeam.id}/scores/r2`, scorePyramid(done, all.length, LIMIT * 1000));
  };

  useEffect(() => {
    if (left === 0 && p && !p.finishedAt && soyLider) void finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left]);

  const drop = async (tier: Tier) => {
    if (!soyLider || !sel || !myTeam || !p || p.finishedAt) return;
    const brand = all.find((b) => b.id === sel)!;
    haptic(10);
    if (brand.tier === tier) {
      const list = [...(p.placed[tier] ?? []), brand.id];
      sfx.correct(); burst(0.5, 0.5);
      show(`${brand.name} → ${TIERS[tier].label} ✅`, 'ok');
      setSel(null);
      await room.set(state.code, `teams/${myTeam.id}/pyramid/placed/${tier}`, list);
      if (placedIds.length + 1 === all.length) {
        const done = { ...p, placed: { ...p.placed, [tier]: list } };
        setTimeout(() => { void finish(done); bigWin(); sfx.win(); }, 400);
      }
    } else {
      sfx.wrong(); haptic([24, 50, 24]);
      show(`${brand.name} no va en ${TIERS[tier].label}`, 'bad');
      await room.transact(state.code, `teams/${myTeam.id}/pyramid/mistakes`, (c) => ((c as number) ?? 0) + 1);
    }
  };

  const todosTerminaron = Object.values(state.teams).every(
    (t) => t.pyramid?.finishedAt || !Object.values(state.players).some((x) => x.teamId === t.id && x.online),
  );

  /** Cortar no debe costarle el reto a nadie: se guarda lo que cada grupo ubicó */
  const cerrarYSeguir = async () => {
    for (const t of playingTeams(state)) {
      if (!t.pyramid || t.pyramid.finishedAt) continue;
      const total = BRANDS.filter((b) => b.species === t.pyramid!.species).length;
      const done = { ...t.pyramid, finishedAt: Date.now() };
      await room.set(state.code, `teams/${t.id}/pyramid`, done);
      await room.set(state.code, `teams/${t.id}/scores/r2`, scorePyramid(done, total, LIMIT * 1000));
    }
    await room.set(state.code, 'phase', 'vote3');
    sfx.win();
  };

  if (isHost && !myTeam) {
    return (
      <Screen k="r2-host">
        <TopBar title="Reto 2 · Pirámide" sub="Los grupos trabajan a la vez" onBack={onExit} />
        <LiveScores state={state} reto="r2" />
        <Button variant="primary" onClick={cerrarYSeguir}>
          {todosTerminaron ? '▶ Pasar al Reto 3' : 'Cortar y pasar al Reto 3'}
        </Button>
      </Screen>
    );
  }

  if (!myTeam) return <Screen k="r2-sin"><TopBar title="Reto 2" onBack={onExit} /><div className="card center hint">No estás en ningún equipo.</div></Screen>;
  if (!p) return <Screen k="r2-load"><TopBar title="Reto 2" onBack={onExit} /><div className="card center hint">Preparando la pirámide…</div></Screen>;

  if (p.finishedAt) {
    return (
      <Screen k="r2-done">
        <TopBar title={myTeam.name} sub="Reto 2 terminado" onBack={onExit} />
        <motion.div className="card center stack" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <Emblem emblem={myTeam.emblem} size={64} />
          <h1 style={{ fontSize: 23 }}>{placedIds.length === all.length ? '¡Pirámide completa!' : 'Se acabó el tiempo'}</h1>
          <div style={{ fontSize: 40, fontWeight: 900, color: 'var(--red)', fontFamily: 'Baloo 2' }}>
            {myTeam.scores?.r2 ?? 0} <span style={{ fontSize: 15 }}>pts</span>
          </div>
          <div className="row wrap" style={{ justifyContent: 'center' }}>
            <span className="pill">✅ {placedIds.length}/{all.length}</span>
            <span className="pill">❌ {p.mistakes}</span>
          </div>
        </motion.div>
        <div className="card">
          <Pyramid>{(t) => <>{all.filter((b) => b.tier === t).map((b) => <LogoPlate key={b.id} brand={b} h={17} minW={74} />)}</>}</Pyramid>
        </div>
        <LiveScores state={state} reto="r2" />
        {isHost && (
          <Button variant="primary" onClick={cerrarYSeguir}>
            ▶ Pasar al Reto 3
          </Button>
        )}
      </Screen>
    );
  }

  return (
    <Screen k="r2">
      <TopBar title={myTeam.name} sub={`${placedIds.length}/${all.length} · ${SPECIES_EMOJI[p.species]} ${SPECIES_LABEL[p.species]}`}
        onBack={onExit}
        right={<div className="pill" style={{ background: left <= 20 ? 'var(--bad)' : undefined, color: left <= 20 ? '#fff' : undefined }}>⏱ {fmtTime(left)}</div>} />
      <Bar value={placedIds.length} max={all.length} thin />

      {soyLider ? (
        <div className="hint center">Tú marcas: toca una marca y luego su <b>nivel</b>.</div>
      ) : (
        <div className="readonly-note">
          👀 Está marcando {state.players[myTeam.leaders?.r2 ?? '']?.name ?? 'tu líder'} — dile dónde va cada marca
        </div>
      )}

      <div className="card">
        <Pyramid onDrop={drop} active={Boolean(sel)}>
          {(t) => (
            <>
              {(p.placed[t] ?? []).map((id) => {
                const b = all.find((x) => x.id === id);
                if (!b) return null;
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
          {sel ? `AHORA EL NIVEL DE ${all.find((b) => b.id === sel)!.name}` : 'MARCAS POR UBICAR'}
        </div>
        <div className="row wrap" style={{ gap: 8, justifyContent: 'center' }}>
          {bank.map((id) => {
            const b = all.find((x) => x.id === id)!;
            return (
              <motion.div key={id} layout initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                <LogoPlate brand={b} h={24} minW={100} selected={sel === id}
                  onPick={soyLider ? () => { setSel(sel === id ? null : id); sfx.select(); haptic(8); } : undefined} />
              </motion.div>
            );
          })}
        </div>
      </div>

      {toast}
    </Screen>
  );
}
