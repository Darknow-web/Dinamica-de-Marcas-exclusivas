import { motion } from 'framer-motion';
import { useState } from 'react';
import { Button, Screen, SuperPetLogo } from '../components/UI';
import { sfx, unlockAudio, startMusic } from '../game/audio';

const AVATARS = ['🐶', '🐱', '🦮', '🐈‍⬛', '🐕‍🦺', '🐩', '🦴', '🐾', '🐹', '🐰', '🦜', '🐢'];

export default function Splash({ onStart, defaults }: {
  onStart: (name: string, avatar: string, tienda: string) => void;
  defaults: { name: string; avatar: string; tienda: string };
}) {
  const [name, setName] = useState(defaults.name);
  const [avatar, setAvatar] = useState(defaults.avatar || '🐶');
  const [tienda, setTienda] = useState(defaults.tienda);

  const go = () => {
    unlockAudio();
    startMusic();
    sfx.win();
    onStart(name.trim() || 'Colaborador', avatar, tienda.trim());
  };

  return (
    <Screen k="splash">
      <div className="center stack" style={{ paddingTop: 18, gap: 8 }}>
        <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 220, damping: 14 }}>
          <SuperPetLogo height={40} />
        </motion.div>

        <motion.div
          initial={{ y: 26, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 }}
          className="stack" style={{ gap: 2 }}
        >
          <h1 style={{ fontSize: 40, lineHeight: 1, letterSpacing: -0.5 }}>
            EL RETO
          </h1>
          <h1 style={{ fontSize: 30, lineHeight: 1.05, color: 'var(--sp-yellow)' }}>
            MARCAS EXCLUSIVAS
          </h1>
          <div className="hint" style={{ marginTop: 6 }}>
            Aprende jugando los ingredientes, beneficios y presentaciones de nuestras 14 fichas de marca.
          </div>
        </motion.div>

        <motion.div className="mascot" style={{ fontSize: 62 }}
          initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3, type: 'spring', stiffness: 260, damping: 12 }}>
          🐕
        </motion.div>
      </div>

      <motion.div className="card stack" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.35 }}>
        <div className="tiny">¿CÓMO TE LLAMAS?</div>
        <input className="field" placeholder="Tu nombre" value={name} maxLength={22}
          onChange={(e) => setName(e.target.value)} />

        <div className="tiny" style={{ marginTop: 4 }}>TU TIENDA (OPCIONAL)</div>
        <input className="field" placeholder="Ej. SP12" value={tienda} maxLength={14}
          onChange={(e) => setTienda(e.target.value.toUpperCase())} />

        <div className="tiny" style={{ marginTop: 4 }}>ELIGE TU AVATAR</div>
        <div className="scroll-x">
          {AVATARS.map((a) => (
            <motion.button key={a} whileTap={{ scale: 0.85 }}
              className={`chip ${avatar === a ? 'on' : ''}`}
              style={{ fontSize: 24, padding: '8px 12px' }}
              onClick={() => { setAvatar(a); sfx.select(); }}>
              {a}
            </motion.button>
          ))}
        </div>

        <Button variant="primary" onClick={go} style={{ marginTop: 6 }}>
          ▶  ¡EMPEZAR EL RETO!
        </Button>
        <div className="tiny center">Con sonido 🔊 se disfruta mucho más</div>
      </motion.div>
    </Screen>
  );
}
