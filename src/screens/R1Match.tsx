import { motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { BRANDS, SPECIES_LABEL, brandById } from '../data/brands';
import { TIERS } from '../data/tiers';
import { Emblem } from '../components/Emblem';
import { Bar, BrandHero, Button, Screen, TopBar, useToast } from '../components/UI';
import { burst, bigWin } from '../components/fx';
import { sfx, haptic } from '../game/audio';
import { scoreMatch } from '../game/scoring';
import { playingTeams } from '../game/teams';
import { shuffle, fmtTime } from '../game/utils';
import { room } from '../net/room';
import { myUid } from '../net/useRoom';
import type { RoomState } from '../net/types';
import LiveScores from '../components/LiveScores';

const LIMIT = 150; // segundos

/** A cada grupo le toca una ficha distinta */
export const brandForTeam = (teamIndex: number, seed: string) => {
  const list = shuffle(BRANDS.map((b) => b.id));
  // orden estable dentro de la sala
  const h = [...seed].reduce((a, c) => a + c.charCodeAt(0), 0);
  return list[(teamIndex + h) % list.length];
};

export default function R1Match({ state, onExit }: { state: RoomState; onExit: () => void }) {
  const me = state.players[myUid];
  const isHost = state.hostUid === myUid;
  const myTeam = me?.teamId ? state.teams[me.teamId] : null;
  const soyLider = myTeam?.leaders?.r1 === myUid;

  const { toast, show } = useToast();
  const [sel, setSel] = useState<{ side: 'f' | 'b'; idx: number } | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [left, setLeft] = useState(LIMIT);

  const m = myTeam?.match ?? null;
  const brand = m ? brandById(m.brandId) : null;

  // el líder crea el tablero de su equipo la primera vez
  useEffect(() => {
    if (!myTeam || myTeam.match || !soyLider) return;
    const idx = Object.keys(state.teams).indexOf(myTeam.id);
    void room.set(state.code, `teams/${myTeam.id}/match`, {
      brandId: brandForTeam(idx, state.code),
      solved: [], mistakes: 0, startedAt: Date.now(), finishedAt: null,
    });
  }, [myTeam, soyLider, state.code, state.teams]);

  // barajado estable por equipo, para que líder y espectadores vean lo mismo
  const columns = useMemo(() => {
    if (!brand || !myTeam) return null;
    const seed = myTeam.id + brand.id;
    const f = shuffle(brand.pairs.map((p, i) => ({ i, text: p.feature, icon: p.icon })));
    const b = shuffle(brand.pairs.map((p, i) => ({ i, text: p.benefit, icon: '✨' })));
    return { f, b, seed };
  }, [brand, myTeam?.id]);

  useEffect(() => {
    if (!m || m.finishedAt) return;
    const t = setInterval(() => {
      const gone = Math.floor((Date.now() - m.startedAt) / 1000);
      setLeft(Math.max(0, LIMIT - gone));
    }, 500);
    return () => clearInterval(t);
  }, [m?.startedAt, m?.finishedAt]);

  const finish = async () => {
    if (!myTeam || !m || !brand || m.finishedAt) return;
    const done = { ...m, finishedAt: Date.now() };
    await room.set(state.code, `teams/${myTeam.id}/match`, done);
    await room.set(state.code, `teams/${myTeam.id}/scores/r1`, scoreMatch(done, brand.pairs.length, LIMIT * 1000));
  };

  useEffect(() => {
    if (left === 0 && m && !m.finishedAt && soyLider) void finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left]);

  const tap = (side: 'f' | 'b', idx: number) => {
    if (!soyLider || !myTeam || !m || m.finishedAt || err) return;
    haptic(8);
    if (!sel) { setSel({ side, idx }); sfx.select(); return; }
    if (sel.side === side) { setSel({ side, idx }); sfx.select(); return; }

    if (sel.idx === idx) {
      const solved = [...m.solved, idx];
      sfx.correct(); burst(0.5, 0.5); haptic([10, 40, 12]);
      show('¡Correcto! 🎉', 'ok');
      setSel(null);
      void room.set(state.code, `teams/${myTeam.id}/match/solved`, solved);
      if (brand && solved.length === brand.pairs.length) {
        setTimeout(() => {
          void room.set(state.code, `teams/${myTeam.id}/match/finishedAt`, Date.now());
          void room.set(state.code, `teams/${myTeam.id}/scores/r1`,
            scoreMatch({ ...m, solved, finishedAt: Date.now() }, brand.pairs.length, LIMIT * 1000));
          bigWin(); sfx.win();
        }, 450);
      }
    } else {
      setErr(`${side}${idx}`);
      sfx.wrong(); haptic([24, 60, 24]);
      show('Esa no es. Conversen y prueben otra 🤔', 'bad');
      void room.transact(state.code, `teams/${myTeam.id}/match/mistakes`, (c) => ((c as number) ?? 0) + 1);
      setTimeout(() => { setErr(null); setSel(null); }, 650);
    }
  };

  const todosTerminaron = Object.values(state.teams).every((t) => t.match?.finishedAt || !Object.values(state.players).some((p) => p.teamId === t.id && p.online));

  /**
   * Si Carlos corta antes de tiempo, cada grupo se queda con lo que alcanzó a
   * unir. Antes el que no terminaba se iba con cero.
   */
  const cerrarYSeguir = async () => {
    for (const t of playingTeams(state)) {
      if (!t.match || t.match.finishedAt) continue;
      const b = brandById(t.match.brandId);
      const done = { ...t.match, finishedAt: Date.now() };
      await room.set(state.code, `teams/${t.id}/match`, done);
      await room.set(state.code, `teams/${t.id}/scores/r1`, scoreMatch(done, b.pairs.length, LIMIT * 1000));
    }
    await room.set(state.code, 'phase', 'vote2');
    sfx.win();
  };

  if (!myTeam && !isHost) {
    return <Screen k="r1-sin"><TopBar title="Reto 1" onBack={onExit} /><div className="card center hint">No estás en ningún equipo.</div></Screen>;
  }

  // Vista del facilitador: marcador de todos los grupos
  if (isHost && !myTeam) {
    return (
      <Screen k="r1-host">
        <TopBar title="Reto 1 · Relacionar" sub="Los grupos trabajan a la vez" onBack={onExit} />
        <LiveScores state={state} reto="r1" />
        <Button variant="primary" onClick={cerrarYSeguir}>
          {todosTerminaron ? '▶ Pasar al Reto 2' : 'Cortar y pasar al Reto 2'}
        </Button>
      </Screen>
    );
  }

  if (!brand || !m || !columns) {
    return <Screen k="r1-load"><TopBar title="Reto 1" onBack={onExit} /><div className="card center hint">Preparando el tablero…</div></Screen>;
  }

  const total = brand.pairs.length;
  const listo = Boolean(m.finishedAt);

  if (listo) {
    return (
      <Screen k="r1-done">
        <TopBar title={myTeam!.name} sub="Reto 1 terminado" onBack={onExit} />
        <motion.div className="card center stack" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <Emblem emblem={myTeam!.emblem} size={64} />
          <h1 style={{ fontSize: 23 }}>{m.solved.length === total ? '¡Ficha completa!' : 'Se acabó el tiempo'}</h1>
          <div style={{ fontSize: 40, fontWeight: 900, color: 'var(--red)', fontFamily: 'Baloo 2' }}>
            {myTeam!.scores?.r1 ?? 0} <span style={{ fontSize: 15 }}>pts</span>
          </div>
          <div className="row wrap" style={{ justifyContent: 'center' }}>
            <span className="pill">✅ {m.solved.length}/{total}</span>
            <span className="pill">❌ {m.mistakes}</span>
          </div>
        </motion.div>
        <div className="card stack" style={{ gap: 8 }}>
          <h3 style={{ fontSize: 15 }}>Las duplas de {brand.name}</h3>
          {brand.pairs.map((p, i) => (
            <div key={i} className="row" style={{ alignItems: 'flex-start', gap: 8 }}>
              <span style={{ fontSize: 17 }}>{p.icon}</span>
              <div><div style={{ fontSize: 12.5, fontWeight: 900 }}>{p.feature}</div><div className="hint">→ {p.benefit}</div></div>
            </div>
          ))}
        </div>
        <LiveScores state={state} reto="r1" />
        {isHost && (
          <Button variant="primary" onClick={cerrarYSeguir}>
            ▶ Pasar al Reto 2
          </Button>
        )}
      </Screen>
    );
  }

  return (
    <Screen k="r1">
      <TopBar title={myTeam!.name} sub={`${m.solved.length}/${total} · ${SPECIES_LABEL[brand.species]} · ${TIERS[brand.tier].label}`}
        onBack={onExit}
        right={<div className="pill" style={{ background: left <= 20 ? 'var(--bad)' : undefined, color: left <= 20 ? '#fff' : undefined }}>⏱ {fmtTime(left)}</div>} />
      <Bar value={m.solved.length} max={total} thin />
      <BrandHero brand={brand} compact />

      {soyLider ? (
        <div className="hint center">Tú marcas: toca un <b>ingrediente</b> y luego su <b>beneficio</b>.</div>
      ) : (
        <div className="readonly-note">
          👀 Está marcando {state.players[myTeam!.leaders?.r1 ?? '']?.name ?? 'tu líder'} — dile qué unir
        </div>
      )}

      <div className="match-grid">
        <div className="col-title">Ingredientes</div>
        <div className="col-title">Beneficios</div>
        <div className="stack" style={{ gap: 7 }}>
          {columns.f.map((it) => (
            <Tile key={`f${it.i}`} it={it} disabled={!soyLider}
              sel={sel?.side === 'f' && sel.idx === it.i} ok={m.solved.includes(it.i)} err={err === `f${it.i}`}
              onTap={() => tap('f', it.i)} />
          ))}
        </div>
        <div className="stack" style={{ gap: 7 }}>
          {columns.b.map((it) => (
            <Tile key={`b${it.i}`} it={it} disabled={!soyLider}
              sel={sel?.side === 'b' && sel.idx === it.i} ok={m.solved.includes(it.i)} err={err === `b${it.i}`}
              onTap={() => tap('b', it.i)} />
          ))}
        </div>
      </div>

      {toast}
    </Screen>
  );
}

function Tile({ it, sel, ok, err, disabled, onTap }: {
  it: { i: number; text: string; icon: string };
  sel: boolean; ok: boolean; err: boolean; disabled: boolean; onTap: () => void;
}) {
  return (
    <motion.button
      layout
      className={`tile ${sel ? 'sel' : ''} ${ok ? 'ok' : ''} ${err ? 'err' : ''}`}
      style={disabled && !ok ? { opacity: 0.92 } : undefined}
      initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 26 }}
      onClick={onTap} disabled={ok || disabled}
    >
      <span className="emo">{ok ? '✅' : it.icon}</span>
      <span>{it.text}</span>
    </motion.button>
  );
}
