import { motion } from 'framer-motion';
import { useState } from 'react';
import { Bar, IconButton, Screen, SuperPetLogo } from '../components/UI';
import type { Profile } from '../game/store';
import { level, levelName, xpInLevel, totalXp, masteryBySpecies, BADGES } from '../game/store';
import { sfx, isMuted, setMuted, haptic } from '../game/audio';
import type { Route } from '../App';

interface Mode { route: Route; title: string; desc: string; icon: string; color: string; tag?: string }

const SOLO: Mode[] = [
  { route: 'match',   title: 'Relaciona la Ficha', desc: 'Une cada ingrediente con su beneficio', icon: '🔗', color: '#E21600', tag: 'EL CLÁSICO' },
  { route: 'pyramid', title: 'Arma la Pirámide',   desc: 'Ubica cada marca en su nivel',          icon: '🔺', color: '#31BEF3' },
  { route: 'quiz',    title: 'Desafío de Marcas',  desc: '3 niveles contrarreloj',               icon: '🎯', color: '#8B58B3' },
  { route: 'roleplay',title: 'Atención al Cliente',desc: 'Vende aplicando el SDOMMA',            icon: '🎭', color: '#C42BB5', tag: 'RETO FINAL' },
];

const GROUP: Mode[] = [
  { route: 'lobby', title: 'Sala en Vivo', desc: 'Equipos, exposición y velocidad', icon: '👥', color: '#3B82F6', tag: 'EN GRUPO' },
];

export default function Home({ profile, go }: { profile: Profile; go: (r: Route) => void }) {
  const [mute, setMute] = useState(isMuted());
  const lv = level(totalXp(profile));
  const m = masteryBySpecies(profile.brandsMastered);

  const card = (x: Mode, i: number) => (
    <motion.button
      key={x.route}
      className="card card-tight row"
      initial={{ opacity: 0, x: -22 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.04 * i, type: 'spring', stiffness: 240, damping: 24 }}
      whileTap={{ scale: 0.97 }}
      style={{ textAlign: 'left', gap: 12, borderLeft: `5px solid ${x.color}` }}
      onClick={() => { sfx.whoosh(); haptic(12); go(x.route); }}
    >
      <div style={{
        width: 50, height: 50, minWidth: 50, borderRadius: 16, display: 'grid', placeItems: 'center',
        fontSize: 26, background: `linear-gradient(160deg, ${x.color}, ${x.color}88)`,
      }}>{x.icon}</div>
      <div className="grow">
        <div className="row" style={{ gap: 6 }}>
          <h3 style={{ fontSize: 16.5 }}>{x.title}</h3>
          {x.tag && (
            <span className="pill" style={{ fontSize: 9, padding: '3px 8px', background: 'var(--gold)', color: '#2B2000', border: 0 }}>
              {x.tag}
            </span>
          )}
        </div>
        <div className="hint">{x.desc}</div>
      </div>
      <div style={{ fontSize: 22, opacity: 0.5 }}>›</div>
    </motion.button>
  );

  return (
    <Screen k="home">
      <div className="topbar">
        <div style={{ fontSize: 30 }}>{profile.avatar}</div>
        <div className="grow">
          <h2 style={{ fontSize: 16 }}>Hola, {profile.name} 👋</h2>
          <div className="sub">Nivel {lv} · {levelName(lv)} {profile.tienda ? `· ${profile.tienda}` : ''}</div>
        </div>
        <IconButton label="Sonido" onClick={() => { const v = !mute; setMuted(v); setMute(v); if (!v) sfx.coin(); }}>
          {mute ? '🔇' : '🔊'}
        </IconButton>
      </div>

      <div className="card card-tight stack" style={{ gap: 8 }}>
        <div className="row-between">
          <div className="pill">⚡ {totalXp(profile).toLocaleString('es-PE')} XP</div>
          <div className="pill">🏅 {profile.badges.length}/{BADGES.length}</div>
          <div className="pill">🐶 {m.perro}/7 · 🐱 {m.gato}/7</div>
        </div>
        <Bar value={xpInLevel(totalXp(profile))} max={800} thin />
        <div className="tiny">
          {800 - xpInLevel(totalXp(profile))} XP para el nivel {lv + 1}
          {profile.teamXp > 0 && ` · ${profile.teamXp.toLocaleString('es-PE')} vienen de tu equipo`}
        </div>
      </div>

      <div className="tiny">JUEGA SOLO</div>
      <div className="stack" style={{ gap: 10 }}>{SOLO.map(card)}</div>

      <div className="tiny">JUEGA EN EQUIPO</div>
      <div className="stack" style={{ gap: 10 }}>{GROUP.map((x, i) => card(x, i + SOLO.length))}</div>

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
