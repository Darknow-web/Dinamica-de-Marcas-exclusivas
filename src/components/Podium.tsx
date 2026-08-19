import { motion } from 'framer-motion';
import { useEffect } from 'react';
import { bigWin } from './fx';
import { sfx } from '../game/audio';

export interface PodiumRow { id: string; name: string; emoji: string; color: string; score: number; sub?: string }

const HEIGHTS = [150, 112, 84];
const MEDALS = ['🥇', '🥈', '🥉'];
/** Orden visual del podio: 2.º a la izquierda, 1.º al centro, 3.º a la derecha */
const LAYOUT = [1, 0, 2];

export default function Podium({ rows, title }: { rows: PodiumRow[]; title?: string }) {
  const top = rows.slice(0, 3);
  const rest = rows.slice(3);
  const last = rows.length > 1 ? rows[rows.length - 1] : null;

  useEffect(() => { bigWin(); sfx.win(); }, []);

  return (
    <div className="stack">
      {title && <h2 className="center" style={{ fontSize: 22 }}>{title}</h2>}

      <div className="podium">
        {LAYOUT.map((rank) => {
          const r = top[rank];
          if (!r) return <div key={rank} className="podium-col" />;
          return (
            <div key={r.id} className="podium-col">
              <motion.div
                initial={{ scale: 0, y: 30 }}
                animate={{ scale: 1, y: 0 }}
                transition={{ delay: 0.25 + rank * 0.22, type: 'spring', stiffness: 280, damping: 14 }}
                style={{ fontSize: 34 }}
              >
                {r.emoji}
              </motion.div>
              <div className="podium-name">{r.name}</div>
              <div className="tiny" style={{ fontWeight: 900, color: 'var(--gold)' }}>{r.score} pts</div>
              <motion.div
                className="podium-block"
                initial={{ height: 0 }}
                animate={{ height: HEIGHTS[rank] }}
                transition={{ delay: 0.15 + rank * 0.22, type: 'spring', stiffness: 120, damping: 16 }}
                style={{ background: `linear-gradient(180deg, ${r.color}, ${r.color}AA)` }}
              >
                {MEDALS[rank]}
              </motion.div>
            </div>
          );
        })}
      </div>

      {rest.length > 0 && (
        <div className="stack" style={{ gap: 7 }}>
          {rest.map((r, i) => (
            <motion.div
              key={r.id}
              className="card card-tight row"
              initial={{ opacity: 0, x: -18 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.9 + i * 0.08 }}
              style={{ gap: 10, borderLeft: `5px solid ${r.color}` }}
            >
              <div style={{ minWidth: 26, textAlign: 'center', fontWeight: 900 }}>{i + 4}</div>
              <div style={{ fontSize: 22 }}>{r.emoji}</div>
              <div className="grow">
                <div style={{ fontSize: 14, fontWeight: 900 }}>{r.name}</div>
                {r.sub && <div className="tiny">{r.sub}</div>}
              </div>
              <div className="pill">{r.score} pts</div>
            </motion.div>
          ))}
        </div>
      )}

      {last && rows.length >= 3 && (
        <motion.div
          className="card card-tight stack"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.3 }}
          style={{ gap: 6, borderLeft: '5px solid var(--sd-o)', background: 'rgba(0,196,232,.10)' }}
        >
          <div className="tiny">A REFORZAR</div>
          <div style={{ fontSize: 14, fontWeight: 900 }}>
            {last.emoji} {last.name}
          </div>
          <div className="hint">
            Es el equipo que más puede crecer. Repasen juntos sus fichas en el modo Estudiar
            y vuelvan a intentarlo: la próxima vuelta suben rápido.
          </div>
        </motion.div>
      )}
    </div>
  );
}
