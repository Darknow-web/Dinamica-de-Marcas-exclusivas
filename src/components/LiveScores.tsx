import { motion } from 'framer-motion';
import { Emblem } from './Emblem';
import { playingTeams, teamTotal } from '../game/teams';
import type { Reto, RoomState } from '../net/types';

/** Marcador en vivo de todos los grupos. Si se le pasa un reto, resalta ese puntaje. */
export default function LiveScores({ state, reto }: { state: RoomState; reto?: Reto }) {
  const teams = playingTeams(state).sort((a, b) => teamTotal(b) - teamTotal(a));
  return (
    <div className="card stack" style={{ gap: 9 }}>
      <div className="tiny">MARCADOR</div>
      {teams.map((t) => {
        const listo = reto === 'r1' ? t.match?.finishedAt : reto === 'r2' ? t.pyramid?.finishedAt : t.quiz?.finishedAt;
        return (
          <motion.div key={t.id} layout className="row" style={{ gap: 10 }}>
            <Emblem emblem={t.emblem} size={30} />
            <div className="grow">
              <div style={{ fontSize: 13.5, fontWeight: 900 }}>{t.name}</div>
              {reto && <div className="tiny">{listo ? '✅ terminó' : '⏳ trabajando'}</div>}
            </div>
            {reto && <span className="pill">{t.scores?.[reto] ?? 0}</span>}
            <span className="pill" style={{ background: 'var(--ink)', color: '#fff', border: 0 }}>
              {teamTotal(t)}
            </span>
          </motion.div>
        );
      })}
    </div>
  );
}
