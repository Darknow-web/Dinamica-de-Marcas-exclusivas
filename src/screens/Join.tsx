import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Button, Screen, SuperPetLogo } from '../components/UI';
import { AVATARS } from '../game/store';
import { sfx, unlockAudio, startMusic } from '../game/audio';
import { isLive, isDemo } from '../net/room';

export default function Join({
  defaults, onCreate, onJoin, error,
}: {
  defaults: { name: string; avatar: string };
  onCreate: (name: string, avatar: string, nGroups: number) => void;
  onJoin: (code: string, name: string, avatar: string) => void;
  error: string | null;
}) {
  const [name, setName] = useState(defaults.name);
  const [avatar, setAvatar] = useState(defaults.avatar || '🐶');
  const [code, setCode] = useState('');
  const [nGroups, setNGroups] = useState(3);
  const [mode, setMode] = useState<'entrar' | 'crear'>('entrar');

  // si el QR trae ?sala=XXXX, se precarga el código
  useEffect(() => {
    try {
      const s = new URLSearchParams(window.location.search).get('sala');
      if (s) setCode(s.toUpperCase().slice(0, 4));
    } catch { /* noop */ }
  }, []);

  const ready = name.trim().length >= 2;
  const go = (fn: () => void) => { unlockAudio(); startMusic(); sfx.win(); fn(); };

  if (!isLive && !isDemo) {
    return (
      <Screen k="sin-config">
        <div className="card stack center" style={{ marginTop: 40 }}>
          <SuperPetLogo height={30} />
          <div style={{ fontSize: 48 }}>🔌</div>
          <h1 style={{ fontSize: 22 }}>Falta conectar la sala</h1>
          <div className="hint">
            La dinámica es en línea entre celulares, así que necesita su base de datos.
            Está todo listo: solo hay que pegar la configuración de Firebase en el archivo
            <b> src/config/firebase.ts</b>. Ahí mismo está el paso a paso.
          </div>
        </div>
      </Screen>
    );
  }

  return (
    <Screen k="join">
      <div className="center stack" style={{ paddingTop: 10, gap: 8 }}>
        <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 220, damping: 14 }}>
          <SuperPetLogo height={34} />
        </motion.div>
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}>
          <h1 style={{ fontSize: 34, lineHeight: 1 }}>EL RETO</h1>
          <h1 style={{ fontSize: 25, lineHeight: 1.1, color: 'var(--red)' }}>MARCAS EXCLUSIVAS</h1>
          <div className="hint" style={{ marginTop: 6 }}>Tres retos por equipo. Un solo ganador. 🏆</div>
        </motion.div>
      </div>

      {error && (
        <div className="card card-tight" style={{ borderLeft: '6px solid var(--bad)', background: 'var(--bad-soft)' }}>
          <div style={{ fontSize: 13, fontWeight: 800 }}>{error}</div>
        </div>
      )}

      <motion.div className="card stack" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
        <div className="tiny">¿CÓMO TE LLAMAS?</div>
        <input className="field" placeholder="Tu nombre" value={name} maxLength={20}
          onChange={(e) => setName(e.target.value)} />

        <div className="tiny" style={{ marginTop: 4 }}>TU AVATAR</div>
        <div className="scroll-x">
          {AVATARS.map((a) => (
            <motion.button key={a} whileTap={{ scale: 0.85 }}
              className={`chip ${avatar === a ? 'on' : ''}`} style={{ fontSize: 23, padding: '7px 12px' }}
              aria-label={`Avatar ${a}`} aria-pressed={avatar === a}
              onClick={() => { setAvatar(a); sfx.select(); }}>
              {a}
            </motion.button>
          ))}
        </div>
      </motion.div>

      <div className="row" style={{ gap: 8 }}>
        {(['entrar', 'crear'] as const).map((m) => (
          <button key={m} className={`chip grow ${mode === m ? 'on' : ''}`} style={{ padding: '12px 0', fontSize: 14.5 }}
            onClick={() => { setMode(m); sfx.tap(); }}>
            {m === 'entrar' ? '📲 Entrar a una sala' : '🎤 Soy el facilitador'}
          </button>
        ))}
      </div>

      {mode === 'entrar' ? (
        <motion.div className="card stack" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="tiny">CÓDIGO DE LA SALA</div>
          <input className="field" placeholder="ABCD" maxLength={4} value={code}
            style={{ textAlign: 'center', letterSpacing: 10, fontSize: 26 }}
            onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z]/g, ''))} />
          <Button variant="primary" disabled={!ready || code.length < 4}
            onClick={() => go(() => onJoin(code, name.trim(), avatar))}>
            Entrar
          </Button>
          <div className="tiny center">Escanea el QR que proyecta tu facilitador y el código se llena solo.</div>
        </motion.div>
      ) : (
        <motion.div className="card stack" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="tiny">¿CUÁNTOS GRUPOS?</div>
          <div className="row wrap" style={{ gap: 8 }}>
            {[2, 3, 4, 5, 6].map((k) => (
              <button key={k} className={`chip ${nGroups === k ? 'on' : ''}`} style={{ minWidth: 50 }}
                onClick={() => { setNGroups(k); sfx.select(); }}>{k}</button>
            ))}
          </div>
          <Button variant="primary" disabled={!ready}
            onClick={() => go(() => onCreate(name.trim(), avatar, nGroups))}>
            Abrir la sala
          </Button>
          <div className="tiny center">Proyecta el QR y que cada uno elija su grupo.</div>
        </motion.div>
      )}

      {isDemo && <div className="tiny center">⚙️ Modo de prueba local — sin servidor</div>}
    </Screen>
  );
}
