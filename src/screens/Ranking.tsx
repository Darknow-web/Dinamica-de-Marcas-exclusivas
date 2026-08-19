import { motion } from 'framer-motion';
import { useMemo } from 'react';
import { readRanking, level, levelName } from '../game/store';
import type { Profile } from '../game/store';
import { Button, Screen, TopBar } from '../components/UI';

export default function Ranking({ profile, onExit }: { profile: Profile; onExit: () => void }) {
  const rows = useMemo(() => {
    const list = readRanking().filter((r) => r.name.toLowerCase() !== profile.name.toLowerCase());
    list.push({ name: profile.name, avatar: profile.avatar, tienda: profile.tienda, xp: profile.xp, at: Date.now() });
    return list.sort((a, b) => b.xp - a.xp).slice(0, 20);
  }, [profile]);

  const medal = (i: number) => (i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}`);

  return (
    <Screen k="rank">
      <TopBar title="Ranking" sub="Marcadores guardados en este dispositivo" onBack={onExit} />
      <div className="card card-tight hint">
        Cada colaborador que juega en este celular queda registrado aquí. Ideal para la competencia por equipos en la capacitación. 🏆
      </div>
      <div className="stack" style={{ gap: 8 }}>
        {rows.map((r, i) => {
          const me = r.name.toLowerCase() === profile.name.toLowerCase();
          const lv = level(r.xp);
          return (
            <motion.div key={r.name + i} className="card card-tight row"
              initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
              style={{ gap: 12, borderLeft: me ? '5px solid var(--sp-red)' : undefined }}>
              <div style={{ fontSize: 20, minWidth: 30, textAlign: 'center', fontWeight: 900 }}>{medal(i)}</div>
              <div style={{ fontSize: 28 }}>{r.avatar}</div>
              <div className="grow" style={{ minWidth: 0 }}>
                <div style={{ fontSize: 14.5, fontWeight: 900 }}>{r.name} {me && <span className="tiny">(tú)</span>}</div>
                <div className="tiny">Nivel {lv} · {levelName(lv)} {r.tienda && `· ${r.tienda}`}</div>
              </div>
              <div className="pill">⚡ {r.xp.toLocaleString('es-PE')}</div>
            </motion.div>
          );
        })}
      </div>
      <Button variant="primary" onClick={onExit}>Volver</Button>
    </Screen>
  );
}
