import { motion } from 'framer-motion';
import { BADGES, level, levelName, xpInLevel } from '../game/store';
import type { Profile } from '../game/store';
import { Bar, Button, Screen, TopBar, SuperPetLogo } from '../components/UI';
import { BRANDS } from '../data/brands';

export default function Badges({ profile, onExit }: { profile: Profile; onExit: () => void }) {
  const lv = level(profile.xp);
  return (
    <Screen k="badges">
      <TopBar title="Mis Medallas" sub={`${profile.badges.length} de ${BADGES.length} conseguidas`} onBack={onExit} />

      <motion.div className="card center stack" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
        <div style={{ fontSize: 56 }}>{profile.avatar}</div>
        <h2 style={{ fontSize: 22 }}>{profile.name}</h2>
        <div className="hint">Nivel {lv} · {levelName(lv)} {profile.tienda && `· ${profile.tienda}`}</div>
        <Bar value={xpInLevel(profile.xp)} max={700} />
        <div className="row" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
          <span className="pill">⚡ {profile.xp.toLocaleString('es-PE')} XP</span>
          <span className="pill">🔥 racha x{profile.bestCombo}</span>
          <span className="pill">🎮 {profile.plays} partidas</span>
        </div>
      </motion.div>

      <div className="card stack">
        <h3 style={{ fontSize: 16 }}>Medallas</h3>
        <div className="grid-3">
          {BADGES.map((b, i) => {
            const got = profile.badges.includes(b.id);
            return (
              <motion.div key={b.id} className={`badge-tile ${got ? 'got' : ''}`}
                initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}>
                <div className="ic">{b.icon}</div>
                <div className="nm">{b.label}</div>
                <div className="tiny" style={{ fontSize: 9.5, lineHeight: 1.25 }}>{got ? b.desc : '🔒 Bloqueada'}</div>
              </motion.div>
            );
          })}
        </div>
      </div>

      <div className="card stack">
        <h3 style={{ fontSize: 16 }}>Marcas dominadas</h3>
        <Bar value={profile.brandsMastered.length} max={BRANDS.length} thin />
        <div className="row wrap" style={{ gap: 8 }}>
          {BRANDS.map((b) => {
            const got = profile.brandsMastered.includes(b.id);
            return (
              <div key={b.id} className={`brand-chip ${b.logoOnDark ? 'dark' : ''} ${got ? '' : 'locked'}`}>
                <img src={b.logo} alt={b.name} />
              </div>
            );
          })}
        </div>
        <div className="tiny">Domina una marca completando “Relaciona la Marca” sin errores.</div>
      </div>

      <div className="center" style={{ opacity: 0.7 }}><SuperPetLogo height={22} /></div>
      <Button variant="primary" onClick={onExit}>Volver</Button>
    </Screen>
  );
}
