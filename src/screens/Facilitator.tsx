import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Button, Screen, SuperPetLogo, TopBar } from '../components/UI';
import { sfx } from '../game/audio';
import { isFirebaseConfigured as isLive } from '../config/firebase';
import { aiAvailable } from '../ai/apiKey';

export default function Facilitator({ onExit, onReset }: { onExit: () => void; onReset: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [url, setUrl] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const u = window.location.href.split('#')[0].split('?')[0];
    setUrl(u);
    if (canvas.current) {
      void QRCode.toCanvas(canvas.current, u, {
        width: 240, margin: 1, color: { dark: '#060643', light: '#FFFFFF' }, errorCorrectionLevel: 'M',
      });
    }
  }, []);

  const share = () => {
    const msg = `¡Entra al Reto Marcas Exclusivas de SuperPet! 🐾\n${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
    sfx.coin();
  };

  return (
    <Screen k="fac">
      <TopBar title="Modo Facilitador" sub="Para quien dirige la capacitación" onBack={onExit} />

      <motion.div className="card center stack" initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
        <SuperPetLogo height={26} />
        <h3 style={{ fontSize: 17 }}>Escanea para entrar al reto</h3>
        <div style={{ background: '#fff', padding: 12, borderRadius: 20, lineHeight: 0 }}>
          <canvas ref={canvas} style={{ width: 210, height: 210 }} />
        </div>
        <div className="tiny" style={{ wordBreak: 'break-all' }}>{url}</div>
        <div className="grid-2" style={{ width: '100%' }}>
          <Button variant="gold" onClick={share}>💬 Enviar</Button>
          <Button onClick={async () => {
            try { await navigator.clipboard.writeText(url); setCopied(true); sfx.coin(); setTimeout(() => setCopied(false), 1800); }
            catch { /* noop */ }
          }}>{copied ? '✅ Copiado' : '🔗 Copiar'}</Button>
        </div>
        <div className="hint">
          <b>En Lima:</b> proyecta o imprime este QR y que lo escaneen.<br />
          <b>En provincia:</b> envíales el link por WhatsApp. Para la sala en vivo se comparte además un código de 4 letras.
        </div>
      </motion.div>

      <div className="card stack" style={{ gap: 8 }}>
        <h3 style={{ fontSize: 16 }}>Estado del sistema</h3>
        <div className="row-between">
          <span style={{ fontSize: 13, fontWeight: 800 }}>Sala en vivo (Firebase)</span>
          <span className="pill" style={{ background: isLive ? 'var(--ok)' : 'var(--gold)', color: '#0B2415', border: 0 }}>
            {isLive ? 'Conectada' : 'Modo local'}
          </span>
        </div>
        <div className="row-between">
          <span style={{ fontSize: 13, fontWeight: 800 }}>Cliente con IA (Gemini)</span>
          <span className="pill" style={{ background: aiAvailable ? 'var(--ok)' : 'var(--gold)', color: '#0B2415', border: 0 }}>
            {aiAvailable ? 'Activa' : 'Modo guionado'}
          </span>
        </div>
        <div className="hint">
          {isLive
            ? 'Los colaboradores aparecen en la sala en tiempo real desde sus celulares.'
            : 'Sin Firebase la sala funciona solo en este dispositivo: tú repartes los equipos y calificas. Para activarla, pega la config en src/config/firebase.ts.'}
        </div>
      </div>

      <div className="card stack">
        <h3 style={{ fontSize: 16 }}>Cómo correr la dinámica (60–75 min)</h3>
        {GUIDE.map((g, i) => (
          <motion.div key={i} className="row" style={{ alignItems: 'flex-start', gap: 10 }}
            initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
            <div style={{
              minWidth: 26, height: 26, borderRadius: 9, background: g.color,
              display: 'grid', placeItems: 'center', fontSize: 13, fontWeight: 900, color: '#fff',
            }}>{i + 1}</div>
            <div className="grow">
              <div style={{ fontSize: 13.5, fontWeight: 900 }}>{g.t}</div>
              <div className="hint">{g.d}</div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="card stack">
        <h3 style={{ fontSize: 16 }}>Datos de este equipo</h3>
        <div className="hint">
          El avance, las medallas y el ranking se guardan en el navegador de cada celular.
          Si vas a usar un mismo equipo con varias personas, reinicia el perfil entre turnos.
        </div>
        <Button variant="danger" onClick={() => { sfx.wrong(); onReset(); }}>🗑️ Reiniciar mi perfil</Button>
      </div>
    </Screen>
  );
}

const GUIDE = [
  { color: '#E21600', t: 'Proyecta el QR', d: 'Cada colaborador entra desde su celular, pone su nombre y su tienda.' },
  { color: '#FFC107', t: 'Calentamiento: Arma la Pirámide', d: '5 minutos. Ubican las marcas de perro y de gato en sus 5 niveles.' },
  { color: '#00C4E8', t: 'El clásico: Relaciona la Ficha', d: 'Cada uno juega 2 o 3 fichas. Aquí se aprende ingrediente ↔ beneficio.' },
  { color: '#8B58B3', t: 'Desafío de Marcas', d: 'Que empiecen en fácil y suban a difícil. El nivel difícil pregunta posicionamiento y competencia.' },
  { color: '#3B82F6', t: 'Sala en Vivo: equipos', d: 'Crea la sala, sortea equipos y cartillas, dejen que voten el nombre de su grupo y dales 6 minutos.' },
  { color: '#3B82F6', t: 'Exposición calificada', d: 'Cada equipo pasa adelante; tú marcas ✅ o ❌ desde tu celular por cada dupla.' },
  { color: '#FFC107', t: 'Ronda de velocidad', d: 'La app sortea un representante distinto por equipo en cada pregunta. Gana el que responde primero.' },
  { color: '#C42BB5', t: 'Cierre: Atención al Cliente', d: 'Cada uno atiende un caso aplicando el SDOMMA. Revisen juntos un acta de venta.' },
  { color: '#E21600', t: 'Premiación', d: 'Revisa el podio de equipos y la tabla de clasificación. Reconoce al de mayor puntaje.' },
];
