import { motion } from 'framer-motion';
import { BADGES, level, levelName, xpInLevel, totalXp, masteryBySpecies } from '../game/store';
import type { Profile } from '../game/store';
import { Bar, Button, LogoPlate, Screen, SuperPetLogo, TopBar } from '../components/UI';
import { BRANDS, SPECIES_EMOJI, SPECIES_LABEL } from '../data/brands';
import type { Species } from '../data/brands';

const GROUPS: { id: 'marcas' | 'quiz' | 'venta' | 'equipo'; label: string; icon: string }[] = [
  { id: 'marcas', label: 'Portafolio', icon: '🏷️' },
  { id: 'quiz', label: 'Desafíos', icon: '🎯' },
  { id: 'venta', label: 'Venta', icon: '🤝' },
  { id: 'equipo', label: 'Equipo', icon: '👥' },
];

export default function Badges({ profile, onExit }: { profile: Profile; onExit: () => void }) {
  const lv = level(totalXp(profile));
  const m = masteryBySpecies(profile.brandsMastered);

  return (
    <Screen k="badges">
      <TopBar title="Mis Logros" sub={`${profile.badges.length} de ${BADGES.length} medallas`} onBack={onExit} />

      <motion.div className="card center stack" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
        <div style={{ fontSize: 56 }}>{profile.avatar}</div>
        <h2 style={{ fontSize: 22 }}>{profile.name}</h2>
        <div className="hint">Nivel {lv} · {levelName(lv)} {profile.tienda && `· ${profile.tienda}`}</div>
        <Bar value={xpInLevel(totalXp(profile))} max={800} />
        <div className="row wrap" style={{ justifyContent: 'center' }}>
          <span className="pill">⚡ {profile.xp.toLocaleString('es-PE')} solo</span>
          <span className="pill">👥 {profile.teamXp.toLocaleString('es-PE')} equipo</span>
          <span className="pill">🔥 x{profile.bestCombo}</span>
        </div>
      </motion.div>

      {GROUPS.map((g) => {
        const list = BADGES.filter((b) => b.group === g.id);
        const got = list.filter((b) => profile.badges.includes(b.id)).length;
        return (
          <div key={g.id} className="card stack">
            <div className="row-between">
              <h3 style={{ fontSize: 16 }}>{g.icon} {g.label}</h3>
              <span className="pill">{got}/{list.length}</span>
            </div>
            <div className="grid-3">
              {list.map((b, i) => {
                const has = profile.badges.includes(b.id);
                return (
                  <motion.div key={b.id} className={`badge-tile ${has ? 'got' : ''}`}
                    initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.04 }}>
                    <div className="ic">{b.icon}</div>
                    <div className="nm">{b.label}</div>
                    <div className="tiny" style={{ fontSize: 9.5, lineHeight: 1.25 }}>{has ? b.desc : '🔒 Bloqueada'}</div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        );
      })}

      <div className="card stack">
        <h3 style={{ fontSize: 16 }}>Fichas dominadas</h3>
        <Bar value={m.total} max={BRANDS.length} thin />
        {(['perro', 'gato'] as Species[]).map((sp) => (
          <div key={sp} className="stack" style={{ gap: 6 }}>
            <div className="tiny">{SPECIES_EMOJI[sp]} {SPECIES_LABEL[sp].toUpperCase()} · {m[sp]}/7</div>
            <div className="row wrap" style={{ gap: 7 }}>
              {BRANDS.filter((b) => b.species === sp).map((b) => (
                <div key={b.id} className={profile.brandsMastered.includes(b.id) ? '' : 'locked'}>
                  <LogoPlate logo={b.logo} name={b.name} color={b.color} ink={b.logoInk} h={20} minW={88} />
                </div>
              ))}
            </div>
          </div>
        ))}
        <div className="tiny">Domina una ficha completando “Relaciona la Ficha” sin errores.</div>
      </div>

      <div className="center" style={{ opacity: 0.7 }}><SuperPetLogo height={22} /></div>
      <Button variant="primary" onClick={onExit}>Volver</Button>
    </Screen>
  );
}
