import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import { AnimatedBg } from './components/UI';
import { badgeRain } from './components/fx';
import { sfx, unlockAudio } from './game/audio';
import { BADGES, pushRanking, useProfile } from './game/store';
import { BRANDS } from './data/brands';

import Splash from './screens/Splash';
import Home from './screens/Home';
import MatchGame from './screens/MatchGame';
import PyramidGame from './screens/PyramidGame';
import PresentationsGame from './screens/PresentationsGame';
import ToysGame from './screens/ToysGame';
import RolePlay from './screens/RolePlay';
import TeamMode from './screens/TeamMode';
import Study from './screens/Study';
import Badges from './screens/Badges';
import Ranking from './screens/Ranking';
import Facilitator from './screens/Facilitator';

export type Route =
  | 'splash' | 'home' | 'match' | 'pyramid' | 'presentations' | 'toys'
  | 'roleplay' | 'team' | 'study' | 'badges' | 'ranking' | 'facilitator';

export default function App() {
  const { profile, addXp, award, masterBrand, setCombo, countPlay, login, reset } = useProfile();
  const [route, setRoute] = useState<Route>(profile.name ? 'home' : 'splash');
  const [popup, setPopup] = useState<string | null>(null);

  /* Desbloquea el audio con el primer toque del usuario (política de iOS/Android). */
  useEffect(() => {
    const h = () => unlockAudio();
    window.addEventListener('pointerdown', h, { once: true });
    return () => window.removeEventListener('pointerdown', h);
  }, []);

  /* Guarda el marcador del jugador en el ranking local. */
  useEffect(() => {
    if (profile.name) pushRanking({ name: profile.name, avatar: profile.avatar, tienda: profile.tienda, xp: profile.xp, at: Date.now() });
  }, [profile.name, profile.avatar, profile.tienda, profile.xp]);

  const grant = useCallback((id: string) => {
    if (profile.badges.includes(id)) return;
    if (award(id)) {
      const b = BADGES.find((x) => x.id === id)!;
      setPopup(`${b.icon}|${b.label}|${b.desc}`);
      badgeRain();
      sfx.badge();
      setTimeout(() => setPopup(null), 3200);
    }
  }, [award, profile.badges]);

  /** Recompensas comunes al terminar cualquier reto. */
  const reward = useCallback((xp: number, combo = 0) => {
    addXp(xp);
    countPlay();
    if (combo) setCombo(combo);
    grant('primer-paso');
    if (combo >= 10) grant('combo10');
    if (profile.xp + xp >= 5000) grant('campeon');
  }, [addXp, countPlay, setCombo, grant, profile.xp]);

  const go = (r: Route) => setRoute(r);
  const home = () => setRoute('home');

  return (
    <>
      <AnimatedBg />
      <div className="app">
        <AnimatePresence mode="wait">
          {route === 'splash' && (
            <Splash key="splash" defaults={profile}
              onStart={(name, avatar, tienda) => { login(name, avatar, tienda); setRoute('home'); }} />
          )}

          {route === 'home' && <Home key="home" profile={profile} go={go} />}

          {route === 'match' && (
            <MatchGame key="match" mastered={profile.brandsMastered} onExit={home}
              onFinish={({ brandId, xp, perfect, combo }) => {
                reward(xp, combo);
                if (perfect) {
                  grant('relaciona');
                  masterBrand(brandId);
                  if (profile.brandsMastered.length + 1 >= BRANDS.length) grant('todas-marcas');
                }
              }} />
          )}

          {route === 'pyramid' && (
            <PyramidGame key="pyr" onExit={home}
              onFinish={({ xp, perfect }) => { reward(xp); if (perfect) grant('piramide'); }} />
          )}

          {route === 'presentations' && (
            <PresentationsGame key="pres" onExit={home}
              onFinish={({ xp, perfect, combo }) => { reward(xp, combo); if (perfect) grant('presentacion'); }} />
          )}

          {route === 'toys' && (
            <ToysGame key="toys" onExit={home}
              onFinish={({ xp, perfect, combo }) => { reward(xp, combo); if (perfect) grant('juguetes'); }} />
          )}

          {route === 'roleplay' && (
            <RolePlay key="rp" onExit={home}
              onFinish={({ xp, perfect }) => { reward(xp); if (perfect) grant('protocolo'); }} />
          )}

          {route === 'team' && <TeamMode key="team" onExit={home} />}
          {route === 'study' && <Study key="study" onExit={home} />}
          {route === 'badges' && <Badges key="badges" profile={profile} onExit={home} />}
          {route === 'ranking' && <Ranking key="rank" profile={profile} onExit={home} />}
          {route === 'facilitator' && (
            <Facilitator key="fac" onExit={home} onReset={() => { reset(); setRoute('splash'); }} />
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {popup && <BadgePopup data={popup} />}
      </AnimatePresence>
    </>
  );
}

function BadgePopup({ data }: { data: string }) {
  const [icon, label, desc] = data.split('|');
  return (
    <motion.div
      style={{
        position: 'fixed', inset: 0, zIndex: 100, display: 'grid', placeItems: 'center',
        background: 'rgba(6,9,14,.72)', backdropFilter: 'blur(6px)', padding: 24,
      }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
    >
      <motion.div className="card center stack" style={{ maxWidth: 320 }}
        initial={{ scale: 0.4, rotate: -14, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 14 }}
      >
        <div className="tiny">¡NUEVA MEDALLA!</div>
        <motion.div style={{ fontSize: 72 }}
          animate={{ rotate: [0, -12, 12, 0], scale: [1, 1.15, 1] }}
          transition={{ repeat: Infinity, duration: 2 }}>{icon}</motion.div>
        <h1 style={{ fontSize: 24, color: 'var(--sp-yellow)' }}>{label}</h1>
        <div className="hint">{desc}</div>
      </motion.div>
    </motion.div>
  );
}
