import { AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';
import { AnimatedBg } from './components/UI';
import { unlockAudio } from './game/audio';
import { useMe } from './game/store';
import { useRoom, savedCode, forgetCode } from './net/useRoom';
import { room } from './net/room';

import Join from './screens/Join';
import Lobby from './screens/Lobby';
import LeaderVote from './screens/LeaderVote';
import R1Match from './screens/R1Match';
import R2Pyramid from './screens/R2Pyramid';
import R3Quiz from './screens/R3Quiz';
import FinalPodium from './screens/FinalPodium';

export default function App() {
  const { me: yo, save } = useMe();
  const [code, setCode] = useState<string | null>(savedCode() || null);
  const [error, setError] = useState<string | null>(null);
  const { state, me, isHost, gone, create, join } = useRoom(code);

  /* Desbloquea el audio con el primer toque (política de iOS/Android) */
  useEffect(() => {
    const h = () => unlockAudio();
    window.addEventListener('pointerdown', h, { once: true });
    return () => window.removeEventListener('pointerdown', h);
  }, []);

  /* Si la sala ya no existe, se vuelve a la entrada */
  useEffect(() => {
    if (gone && code) {
      forgetCode();
      setCode(null);
      setError('Esa sala ya se cerró. Pide el código nuevo a tu facilitador.');
    }
  }, [gone, code]);

  const salir = () => {
    if (code) void room.leave(code, me?.uid ?? '');
    forgetCode();
    setCode(null);
  };

  if (!code || !state) {
    return (
      <>
        <AnimatedBg />
        <div className="app">
          <AnimatePresence mode="wait">
            <Join
              key="join"
              defaults={yo}
              error={error}
              onCreate={async (name, avatar, nGroups) => {
                try {
                  save(name, avatar);
                  setError(null);
                  setCode(await create(name, avatar, nGroups));
                } catch (e: any) {
                  setError('Error al crear sala. Intenta de nuevo.');
                  console.error(e);
                }
              }}
              onJoin={async (c, name, avatar) => {
                save(name, avatar);
                const ok = await join(c, name, avatar);
                if (ok) { setError(null); setCode(c.toUpperCase()); }
                else setError('No encontramos esa sala. Revisa el código.');
              }}
            />
          </AnimatePresence>
        </div>
      </>
    );
  }

  const P = state.phase;

  return (
    <>
      <AnimatedBg />
      <div className="app">
        <AnimatePresence mode="wait">
          {P === 'lobby' && <Lobby key="lobby" state={state} me={me} isHost={isHost} onExit={salir} />}
          {P === 'vote1' && <LeaderVote key="v1" state={state} reto="r1" onExit={salir} />}
          {P === 'r1' && <R1Match key="r1" state={state} onExit={salir} />}
          {P === 'vote2' && <LeaderVote key="v2" state={state} reto="r2" onExit={salir} />}
          {P === 'r2' && <R2Pyramid key="r2" state={state} onExit={salir} />}
          {P === 'vote3' && <LeaderVote key="v3" state={state} reto="r3" onExit={salir} />}
          {P === 'r3' && <R3Quiz key="r3" state={state} onExit={salir} />}
          {P === 'podium' && <FinalPodium key="podium" state={state} onExit={salir} />}
        </AnimatePresence>
      </div>
    </>
  );
}
