import { motion } from 'framer-motion';
import { useMemo } from 'react';
import { Emblem } from '../components/Emblem';
import { Button, Screen, TopBar } from '../components/UI';
import { sfx, haptic } from '../game/audio';
import { room } from '../net/room';
import { myUid } from '../net/useRoom';
import { RETOS } from '../net/types';
import type { Reto, RoomState, Team } from '../net/types';

const TITULOS: Record<Reto, string> = {
  r1: 'Reto 1 · Relacionar',
  r2: 'Reto 2 · Pirámide',
  r3: 'Reto 3 · Preguntas rápidas',
};

/** El líder de un reto no puede repetir mientras queden compañeros disponibles */
export function candidatesFor(team: Team, members: { uid: string; name: string; avatar: string }[], reto: Reto) {
  const yaFueron = RETOS.filter((r) => r !== reto).map((r) => team.leaders?.[r]).filter(Boolean) as string[];
  const libres = members.filter((m) => !yaFueron.includes(m.uid));
  return libres.length ? libres : members;
}

export default function LeaderVote({
  state, reto, onExit,
}: { state: RoomState; reto: Reto; onExit: () => void }) {
  const me = state.players[myUid];
  const isHost = state.hostUid === myUid;
  const myTeam = me?.teamId ? state.teams[me.teamId] : null;

  const teams = Object.values(state.teams);
  const membersOf = (id: string) => Object.values(state.players).filter((p) => p.teamId === id && p.online);

  const candidates = useMemo(
    () => (myTeam ? candidatesFor(myTeam, membersOf(myTeam.id), reto) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [myTeam, state.players, reto],
  );

  const votes = myTeam?.votes?.[reto] ?? {};
  const myVote = votes[myUid];
  const count = (uid: string) => Object.values(votes).filter((v) => v === uid).length;

  /** Gana el más votado; si nadie votó, el primer candidato */
  const winner = (t: Team) => {
    const v = t.votes?.[reto] ?? {};
    const mem = membersOf(t.id);
    const cands = candidatesFor(t, mem, reto);
    if (!cands.length) return null;
    let best = cands[0].uid;
    let bestN = -1;
    for (const c of cands) {
      const n = Object.values(v).filter((x) => x === c.uid).length;
      if (n > bestN) { best = c.uid; bestN = n; }
    }
    return best;
  };

  const todosVotaron = teams.every((t) => {
    const mem = membersOf(t.id);
    if (!mem.length) return true;
    return Object.keys(t.votes?.[reto] ?? {}).length >= mem.length;
  });

  const arrancar = async () => {
    for (const t of teams) {
      const w = winner(t);
      if (w) await room.set(state.code, `teams/${t.id}/leaders/${reto}`, w);
    }
    await room.set(state.code, 'phase', reto);
    sfx.win();
  };

  return (
    <Screen k={`vote-${reto}`}>
      <TopBar title="Elijan a su líder" sub={TITULOS[reto]} onBack={onExit} />

      <div className="card card-tight hint">
        El líder es quien va a <b>marcar desde su celular</b> en este reto. Los demás lo ven en vivo
        y le dicen qué responder. En cada reto le toca a una persona distinta.
      </div>

      {myTeam ? (
        <div className="card stack" style={{ borderLeft: `7px solid ${myTeam.emblem.color}` }}>
          <div className="row">
            <Emblem emblem={myTeam.emblem} size={40} />
            <div className="grow">
              <div style={{ fontFamily: 'Baloo 2', fontWeight: 800, fontSize: 17 }}>{myTeam.name}</div>
              <div className="tiny">{Object.keys(votes).length} de {membersOf(myTeam.id).length} ya votaron</div>
            </div>
          </div>

          <div className="stack" style={{ gap: 8 }}>
            {candidates.map((c) => {
              const n = count(c.uid);
              const mine = myVote === c.uid;
              return (
                <motion.button key={c.uid} className={`opt ${mine ? 'ok' : ''}`} whileTap={{ scale: 0.98 }}
                  aria-pressed={mine}
                  onClick={async () => {
                    haptic(10); sfx.select();
                    await room.set(state.code, `teams/${myTeam.id}/votes/${reto}/${myUid}`, c.uid);
                  }}>
                  <div className="row-between">
                    <span>{c.avatar} {c.name}{c.uid === myUid && ' (tú)'}</span>
                    <span className="pill">👍 {n}</span>
                  </div>
                </motion.button>
              );
            })}
          </div>

          {candidates.length < membersOf(myTeam.id).length && (
            <div className="tiny">Los que ya dirigieron un reto no aparecen en la lista.</div>
          )}
        </div>
      ) : (
        <div className="card center hint">No estás en ningún equipo.</div>
      )}

      {isHost && (
        <>
          <div className="card card-tight stack" style={{ gap: 7 }}>
            <div className="tiny">AVANCE DE LA VOTACIÓN</div>
            {teams.map((t) => {
              const mem = membersOf(t.id);
              const done = Object.keys(t.votes?.[reto] ?? {}).length;
              return (
                <div key={t.id} className="row-between" style={{ fontSize: 13, fontWeight: 800 }}>
                  <span className="row" style={{ gap: 7 }}><Emblem emblem={t.emblem} size={20} /> {t.name}</span>
                  <span className={done >= mem.length && mem.length ? '' : 'hint'}>
                    {done}/{mem.length} {done >= mem.length && mem.length ? '✅' : ''}
                  </span>
                </div>
              );
            })}
          </div>
          <Button variant="primary" onClick={arrancar}>
            {todosVotaron ? `▶ Empezar ${TITULOS[reto]}` : 'Empezar igual (faltan votos)'}
          </Button>
        </>
      )}
    </Screen>
  );
}
