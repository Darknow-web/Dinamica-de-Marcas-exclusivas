import { motion } from 'framer-motion';
import { Bar, IconButton, Screen, SuperPetLogo } from '../components/UI';
import type { Profile } from '../game/store';
import { level, levelName, xpInLevel } from '../game/store';
import { sfx, isMuted, setMuted, haptic } from '../game/audio';
import { useState } from 'react';
import type { Route } from '../App';

interface Mode {
  route: Route; title: string; desc: string; icon: string; color: string; tag?: string;
}

const MODES: Mode[] = [
  { route: 'match',        title: 'Relaciona la Marca',  desc: 'Une cada característica con su beneficio', icon: '🔗', color: '#FF1209', tag: 'EL CLÁSICO' },
  { route: 'pyramid',      title: 'Arma la Pirámide',    desc: 'Ubica cada marca en su nivel',            icon: '🔺', color: '#BE9000' },
  { route: 'presentations',title: 'Presentaciones',      desc: '¿Qué marca es y para quién?',             icon: '👁️', color: '#2E5496' },
  { route: 'toys',         title: 'Zona Juguetes',       desc: 'Etapa, tamaño, beneficio y seguridad',    icon: '🧸', color: '#3FA34D' },
  { route: 'roleplay',     title: 'Role Play de Venta',  desc: 'Atiende clientes con el protocolo',       icon: '🎭', color: '#8E2B22', tag: 'RETO FINAL' },
  { route: 'team',         title: 'Modo Equipos',        desc: 'La dinámica de cartillas, en el celu',    icon: '👥', color: '#5B8DEF' },
];

export default function Home({ profile, go }: { profile: Profile; go: (r: Route) => void }) {
  const [mute, setMute] = useState(isMuted());
  const lv = level(profile.xp);

  return (
    <Screen k="home">
      <div className="topbar">
        <div style={{ fontSize: 30 }}>{profile.avatar}</div>
        <div className="grow" style={{ minWidth: 0 }}>
          <h2 style={{ fontSize: 16 }}>Hola, {profile.name} 👋</h2>
          <div className="sub">
            Nivel {lv} · {levelName(lv)} {profile.tienda ? `· ${profile.tienda}` : ''}
          </div>
        </div>
        <IconButton label="Sonido" onClick={() => { const m = !mute; setMuted(m); setMute(m); if (!m) sfx.coin(); }}>
          {mute ? '🔇' : '🔊'}
        </IconButton>
      </div>

      <div className="card card-tight stack" style={{ gap: 8 }}>
        <div className="row-between">
          <div className="pill">⚡ {profile.xp.toLocaleString('es-PE')} XP</div>
          <div className="pill">🏅 {profile.badges.length}/9</div>
          <div className="pill">🎯 {profile.brandsMastered.length}/9 marcas</div>
        </div>
        <Bar value={xpInLevel(profile.xp)} max={700} thin />
        <div className="tiny">{700 - xpInLevel(profile.xp)} XP para el nivel {lv + 1}</div>
      </div>

      <div className="stack" style={{ gap: 10 }}>
        {MODES.map((m, i) => (
          <motion.button
            key={m.route}
            className="card card-tight row"
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.05 * i, type: 'spring', stiffness: 240, damping: 24 }}
            whileTap={{ scale: 0.97 }}
            style={{ textAlign: 'left', gap: 12, borderLeft: `5px solid ${m.color}` }}
            onClick={() => { sfx.whoosh(); haptic(12); go(m.route); }}
          >
            <div style={{
              width: 50, height: 50, minWidth: 50, borderRadius: 16, display: 'grid', placeItems: 'center',
              fontSize: 26, background: `linear-gradient(160deg, ${m.color}, ${m.color}88)`,
            }}>{m.icon}</div>
            <div className="grow" style={{ minWidth: 0 }}>
              <div className="row" style={{ gap: 6 }}>
                <h3 style={{ fontSize: 17 }}>{m.title}</h3>
                {m.tag && <span className="pill" style={{ fontSize: 9, padding: '3px 8px', background: 'var(--sp-yellow)', color: '#2B2000', border: 0 }}>{m.tag}</span>}
              </div>
              <div className="hint">{m.desc}</div>
            </div>
            <div style={{ fontSize: 22, opacity: 0.5 }}>›</div>
          </motion.button>
        ))}
      </div>

      <div className="grid-3" style={{ gap: 8 }}>
        <motion.button className="card card-tight center" whileTap={{ scale: 0.95 }} onClick={() => { sfx.tap(); go('study'); }}>
          <div style={{ fontSize: 24 }}>📚</div><div className="tiny">Estudiar</div>
        </motion.button>
        <motion.button className="card card-tight center" whileTap={{ scale: 0.95 }} onClick={() => { sfx.tap(); go('badges'); }}>
          <div style={{ fontSize: 24 }}>🏅</div><div className="tiny">Medallas</div>
        </motion.button>
        <motion.button className="card card-tight center" whileTap={{ scale: 0.95 }} onClick={() => { sfx.tap(); go('ranking'); }}>
          <div style={{ fontSize: 24 }}>🏆</div><div className="tiny">Ranking</div>
        </motion.button>
      </div>

      <div className="row center" style={{ justifyContent: 'center', gap: 8, opacity: 0.75, paddingTop: 4 }}>
        <SuperPetLogo height={22} />
        <button className="tiny" style={{ background: 'none', border: 0, textDecoration: 'underline' }}
          onClick={() => go('facilitator')}>Modo facilitador</button>
      </div>
    </Screen>
  );
}
