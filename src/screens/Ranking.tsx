import { motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { readRanking, level, levelName } from '../game/store';
import type { Profile } from '../game/store';
import { Button, Screen, TopBar } from '../components/UI';
import { sfx } from '../game/audio';

export default function Ranking({ profile, onExit }: { profile: Profile; onExit: () => void }) {
  const [tienda, setTienda] = useState<string>('todas');

  const all = useMemo(() => {
    const list = readRanking().filter((r) => r.name.toLowerCase() !== profile.name.toLowerCase());
    list.push({ name: profile.name, avatar: profile.avatar, tienda: profile.tienda, xp: profile.xp, teamXp: profile.teamXp, at: Date.now() });
    return list.sort((a, b) => (b.xp + b.teamXp) - (a.xp + a.teamXp));
  }, [profile]);

  const tiendas = useMemo(() => Array.from(new Set(all.map((r) => r.tienda).filter(Boolean))), [all]);
  const rows = tienda === 'todas' ? all : all.filter((r) => r.tienda === tienda);
  const medal = (i: number) => (i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}`);

  return (
    <Screen k="rank">
      <TopBar title="Tabla de clasificación" sub="Puntaje individual + el de su equipo" onBack={onExit} />
      <div className="card card-tight hint">
        Suma lo que ganas jugando solo y lo que aporta tu equipo. Se guarda en este dispositivo. 🏆
      </div>

      {tiendas.length > 0 && (
        <div className="scroll-x">
          <button className={`chip ${tienda === 'todas' ? 'on' : ''}`} onClick={() => { setTienda('todas'); sfx.tap(); }}>Todas</button>
          {tiendas.map((t) => (
            <button key={t} className={`chip ${tienda === t ? 'on' : ''}`} onClick={() => { setTienda(t); sfx.tap(); }}>{t}</button>
          ))}
        </div>
      )}

      <div className="stack" style={{ gap: 8 }}>
        {rows.map((r, i) => {
          const me = r.name.toLowerCase() === profile.name.toLowerCase();
          const total = r.xp + r.teamXp;
          const lv = level(total);
          return (
            <motion.div key={r.name + i} className="card card-tight row"
              initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
              style={{ gap: 11, borderLeft: me ? '5px solid var(--sp-red)' : undefined }}>
              <div style={{ minWidth: 28, textAlign: 'center', fontWeight: 900, fontSize: 18 }}>{medal(i)}</div>
              <div style={{ fontSize: 26 }}>{r.avatar}</div>
              <div className="grow">
                <div style={{ fontSize: 14.5, fontWeight: 900 }}>{r.name} {me && <span className="tiny">(tú)</span>}</div>
                <div className="tiny">
                  Nivel {lv} · {levelName(lv)} {r.tienda && `· ${r.tienda}`}
                  {r.teamXp > 0 && ` · 👥 ${r.teamXp}`}
                </div>
              </div>
              <div className="pill">⚡ {total.toLocaleString('es-PE')}</div>
            </motion.div>
          );
        })}
      </div>

      <Button variant="primary" onClick={onExit}>Volver</Button>
    </Screen>
  );
}
