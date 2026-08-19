import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import { AnimatedBg } from './components/UI';
import { badgeRain } from './components/fx';
import { sfx, unlockAudio } from './game/audio';
import { BADGES, pushRanking, useProfile, totalXp, masteryBySpecies } from './game/store';
import { BRANDS } from './data/brands';

import Splash from './screens/Splash';
import Home from './screens/Home';
import MatchGame from './screens/MatchGame';
import PyramidGame from './screens/PyramidGame';
import QuizGame from './screens/QuizGame';
import RolePlay from './screens/RolePlay';
import Lobby from './screens/Lobby';
import type { LobbyExit } from './screens/Lobby';
import TeamMode from './screens/TeamMode';
import SpeedRound from './screens/SpeedRound';
import Study from './screens/Study';
import Badges from './screens/Badges';
import Ranking from './screens/Ranking';
import Facilitator from './screens/Facilitator';

export type Route =
  | 'splash' | 'home' | 'match' | 'pyramid' | 'quiz' | 'roleplay'
  | 'lobby' | 'team' | 'speed' | 'study' | 'badges' | 'ranking' | 'facilitator';

export default function App() {
  const {
    profile, addXp, addTeamXp, award, masterBrand, setCombo, addObjections, countPlay, login, reset,
  } = useProfile();
  const [route, setRoute] = useState<Route>(profile.name ? 'home' : 'splash');
  const [popup, setPopup] = useState<string | null>(null);
  const [roomCode, setRoomCode] = useState<string | null>(null);

  /* Desbloquea el audio con el primer toque (política de iOS/Android) */
  useEffect(() => {
    const h = () => unlockAudio();
    window.addEventListener('pointerdown', h, { once: true });
    return () => window.removeEventListener('pointerdown', h);
  }, []);

  /* Mantiene la tabla de clasificación al día */
  useEffect(() => {
    if (profile.name) {
      pushRanking({
        name: profile.name, avatar: profile.avatar, tienda: profile.tienda,
        xp: profile.xp, teamXp: profile.teamXp, at: Date.now(),
      });
    }
  }, [profile.name, profile.avatar, profile.tienda, profile.xp, profile.teamXp]);

  const grant = useCallback((id: string) => {
    if (profile.badges.includes(id)) return;
    if (award(id)) {
      const b = BADGES.find((x) => x.id === id);
      if (!b) return;
      setPopup(`${b.icon}|${b.label}|${b.desc}`);
      badgeRain();
      sfx.badge();
      setTimeout(() => setPopup(null), 3200);
    }
  }, [award, profile.badges]);

  /** Recompensas comunes de cualquier reto individual */
  const reward = useCallback((xp: number, combo = 0) => {
    addXp(xp);
    countPlay();
    if (combo) setCombo(combo);
    grant('primer-paso');
    if (combo >= 10) grant('combo10');
    if (combo >= 15) grant('combo15');
    if (totalXp(profile) + xp >= 8000) grant('campeon');
  }, [addXp, countPlay, setCombo, grant, profile]);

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
                  const next = Array.from(new Set([...profile.brandsMastered, brandId]));
                  const m = masteryBySpecies(next);
                  if (m.perro >= 7) grant('perros');
                  if (m.gato >= 7) grant('gatos');
                  if (m.total >= BRANDS.length) grant('todas-marcas');
                }
              }} />
          )}

          {route === 'pyramid' && (
            <PyramidGame key="pyr" onExit={home}
              onFinish={({ xp, perfect }) => { reward(xp); if (perfect) grant('piramide'); }} />
          )}

          {route === 'quiz' && (
            <QuizGame key="quiz" onExit={home}
              onFinish={({ level, xp, perfect, combo, usedPositioning }) => {
                reward(xp, combo);
                if (level === 'facil') grant('quiz-facil');
                if (level === 'medio') grant('quiz-medio');
                if (level === 'dificil' && perfect) grant('quiz-dificil');
                if (level === 'dificil' && usedPositioning) grant('posicion');
              }} />
          )}

          {route === 'roleplay' && (
            <RolePlay key="rp" onExit={home}
              onFinish={({ xp, won, perfect, objections, cross, affiliated }) => {
                reward(xp);
                addObjections(objections);
                if (won) grant('protocolo');
                if (perfect) grant('sin-perder');
                if (objections >= 3) grant('objeciones');
                if (affiliated) grant('afiliador');
                if (cross >= 3) grant('cruzada');
                if (!won) grant('aprendizaje');
              }} />
          )}

          {route === 'lobby' && (
            <Lobby key="lobby" profile={profile} onExit={home}
              onStart={({ code, go: dest }: LobbyExit) => { setRoomCode(code); setRoute(dest === 'teams' ? 'team' : 'speed'); }} />
          )}

          {route === 'team' && roomCode && (
            <TeamMode key="team" code={roomCode} onExit={() => setRoute('lobby')}
              onFinish={({ teamXp, podium }) => { addTeamXp(teamXp); if (podium) grant('equipo-podio'); }} />
          )}

          {route === 'speed' && roomCode && (
            <SpeedRound key="speed" code={roomCode} onExit={() => setRoute('lobby')}
              onFinish={({ teamXp, won, wasRep }) => {
                addTeamXp(teamXp);
                if (won) grant('velocidad');
                if (wasRep) grant('representante');
              }} />
          )}

          {route === 'study' && <Study key="study" onExit={home} />}
          {route === 'badges' && <Badges key="badges" profile={profile} onExit={home} />}
          {route === 'ranking' && <Ranking key="rank" profile={profile} onExit={home} />}
          {route === 'facilitator' && (
            <Facilitator key="fac" onExit={home} onReset={() => { reset(); setRoute('splash'); }} />
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>{popup && <BadgePopup data={popup} />}</AnimatePresence>
    </>
  );
}

function BadgePopup({ data }: { data: string }) {
  const [icon, label, desc] = data.split('|');
  return (
    <motion.div
      style={{
        position: 'fixed', inset: 0, zIndex: 100, display: 'grid', placeItems: 'center',
        background: 'rgba(6,6,67,.78)', backdropFilter: 'blur(6px)', padding: 24,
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
        <h1 style={{ fontSize: 24, color: 'var(--gold)' }}>{label}</h1>
        <div className="hint">{desc}</div>
      </motion.div>
    </motion.div>
  );
}
