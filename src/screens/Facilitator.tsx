import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Button, Screen, TopBar, SuperPetLogo } from '../components/UI';
import { sfx } from '../game/audio';

export default function Facilitator({ onExit, onReset }: { onExit: () => void; onReset: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [url, setUrl] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const u = window.location.href.split('#')[0];
    setUrl(u);
    if (canvas.current) {
      void QRCode.toCanvas(canvas.current, u, {
        width: 240, margin: 1,
        color: { dark: '#0E1116', light: '#FFFFFF' },
        errorCorrectionLevel: 'M',
      });
    }
  }, []);

  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setCopied(true); sfx.coin(); setTimeout(() => setCopied(false), 1800); }
    catch { /* noop */ }
  };

  return (
    <Screen k="fac">
      <TopBar title="Modo Facilitador" sub="Para quien dirige la capacitación" onBack={onExit} />

      <motion.div className="card center stack" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
        <SuperPetLogo height={26} />
        <h3 style={{ fontSize: 17 }}>Escanea para entrar al reto</h3>
        <div style={{ background: '#fff', padding: 12, borderRadius: 20, lineHeight: 0 }}>
          <canvas ref={canvas} style={{ width: 220, height: 220 }} />
        </div>
        <div className="tiny" style={{ wordBreak: 'break-all' }}>{url}</div>
        <Button variant="gold" onClick={copy}>{copied ? '✅ ¡Enlace copiado!' : '🔗 Copiar enlace'}</Button>
        <div className="hint">Proyecta este QR o imprímelo: los colaboradores lo escanean y entran directo desde su celular.</div>
      </motion.div>

      <div className="card stack">
        <h3 style={{ fontSize: 16 }}>Cómo correr la dinámica (45–60 min)</h3>
        {GUIDE.map((g, i) => (
          <motion.div key={i} className="row" style={{ alignItems: 'flex-start', gap: 10 }}
            initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}>
            <div style={{
              minWidth: 26, height: 26, borderRadius: 9, background: 'var(--sp-red)',
              display: 'grid', placeItems: 'center', fontSize: 13, fontWeight: 900,
            }}>{i + 1}</div>
            <div className="grow">
              <div style={{ fontSize: 13.5, fontWeight: 900 }}>{g.t}</div>
              <div className="hint">{g.d}</div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="card stack">
        <h3 style={{ fontSize: 16 }}>Datos del dispositivo</h3>
        <div className="hint">
          El avance, las medallas y el ranking se guardan en el navegador de cada celular.
          Si vas a usar un mismo equipo con varias personas, reinicia el perfil entre turnos.
        </div>
        <Button onClick={() => { sfx.wrong(); onReset(); }}>🗑️ Reiniciar mi perfil en este equipo</Button>
      </div>
    </Screen>
  );
}

const GUIDE = [
  { t: 'Proyecta el QR', d: 'Cada colaborador entra desde su celular, pone su nombre y su tienda.' },
  { t: 'Calentamiento: Arma la Pirámide', d: '5 minutos. Todos ubican las 9 marcas en su nivel. Sirve para ordenar el mapa mental.' },
  { t: 'El clásico: Relaciona la Marca', d: 'Cada uno juega 2 o 3 marcas. Aquí se aprende característica ↔ beneficio.' },
  { t: 'Modo Equipos', d: 'Forma grupos, sortea marcas y da 5 minutos. Luego cada grupo expone y tú marcas ✅ o ❌ desde el app.' },
  { t: 'Presentaciones y Juguetes', d: 'Rondas cortas para reforzar formatos, especies y recomendación de juguetes.' },
  { t: 'Cierre: Role Play de Venta', d: 'Cada grupo toma un cliente y aplica los 6 pasos del protocolo con la marca que le tocó.' },
  { t: 'Premiación', d: 'Revisa el Ranking y el podio del Modo Equipos. Reconoce al de mayor XP y al equipo ganador.' },
];
