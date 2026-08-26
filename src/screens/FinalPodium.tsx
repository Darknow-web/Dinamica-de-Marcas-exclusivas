import { motion } from 'framer-motion';
import { Emblem } from '../components/Emblem';
import Podium from '../components/Podium';
import { Button, Screen, SuperPetLogo, TopBar } from '../components/UI';
import { playingTeams, teamTotal } from '../game/teams';
import { RETOS } from '../net/types';
import type { RoomState } from '../net/types';
import { myUid } from '../net/useRoom';
import { room } from '../net/room';
import { sfx } from '../game/audio';

const NOMBRE: Record<string, string> = { r1: 'Relacionar', r2: 'Pirámide', r3: 'Preguntas' };

export default function FinalPodium({ state, onExit }: { state: RoomState; onExit: () => void }) {
  const isHost = state.hostUid === myUid;
  const teams = playingTeams(state).sort((a, b) => teamTotal(b) - teamTotal(a));
  const rows = teams.map((t) => ({
    id: t.id, name: t.name, emoji: t.emblem.icon, color: t.emblem.color, score: teamTotal(t),
    sub: RETOS.map((r) => `${NOMBRE[r]} ${t.scores?.[r] ?? 0}`).join(' · '),
  }));

  return (
    <Screen k="podium">
      <TopBar title="Resultado final" sub="Los tres retos sumados" onBack={onExit} />
      <Podium rows={rows} title="🏆 ¡Tenemos ganador!" />

      <div className="card stack" style={{ gap: 11 }}>
        <h3 style={{ fontSize: 16 }}>Cómo le fue a cada equipo</h3>
        {teams.map((t, i) => (
          <motion.div key={t.id} className="stack" style={{ gap: 7 }}
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 + i * 0.08 }}>
            <div className="row">
              <Emblem emblem={t.emblem} size={30} />
              <span className="grow" style={{ fontSize: 14, fontWeight: 900 }}>{t.name}</span>
              <span className="pill" style={{ background: 'var(--ink)', color: '#fff', border: 0 }}>{teamTotal(t)}</span>
            </div>
            <div className="row" style={{ gap: 6 }}>
              {RETOS.map((r) => {
                const v = t.scores?.[r] ?? 0;
                return (
                  <div key={r} className="grow stack" style={{ gap: 3 }}>
                    <div className="tiny" style={{ fontSize: 9.5 }}>{NOMBRE[r].toUpperCase()}</div>
                    <div className="bar thin"><i style={{ width: `${(v / 1000) * 100}%`, background: t.emblem.color }} /></div>
                    <div className="tiny" style={{ fontSize: 10 }}>{v}</div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        ))}
      </div>

      <div className="center" style={{ opacity: 0.75 }}><SuperPetLogo height={24} /></div>

      {isHost && (
        <Button variant="primary" onClick={async () => {
          await room.set(state.code, 'phase', 'lobby');
          sfx.levelUp();
        }}>
          ↺ Volver a la sala de espera
        </Button>
      )}
    </Screen>
  );
}
