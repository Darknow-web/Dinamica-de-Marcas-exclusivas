import { motion, AnimatePresence } from 'framer-motion';
import type { ReactNode } from 'react';
import { useEffect, useMemo, useState } from 'react';
import { sfx, haptic } from '../game/audio';

/* ---------------- Fondo animado con huellitas ---------------- */
export function AnimatedBg() {
  const paws = useMemo(
    () => Array.from({ length: 9 }, (_, i) => ({
      left: `${(i * 11 + 5) % 95}%`,
      dur: 18 + ((i * 7) % 16),
      delay: -(i * 3.4),
      emoji: ['🐾', '🦴', '🐾', '🐟', '🐾', '🧸', '🐾', '🎾', '🐾'][i],
    })),
    []
  );
  return (
    <div className="app-bg" aria-hidden>
      {paws.map((p, i) => (
        <span key={i} className="paw-float"
          style={{ left: p.left, animationDuration: `${p.dur}s`, animationDelay: `${p.delay}s` }}>
          {p.emoji}
        </span>
      ))}
    </div>
  );
}

/* ---------------- Botón con sonido ---------------- */
export function Button({
  children, onClick, variant = 'default', disabled, style, className = '',
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'default' | 'primary' | 'gold' | 'ghost';
  disabled?: boolean;
  style?: React.CSSProperties;
  className?: string;
}) {
  const cls = `btn ${variant === 'primary' ? 'btn-primary' : variant === 'gold' ? 'btn-gold' : variant === 'ghost' ? 'btn-ghost' : ''} ${className}`;
  return (
    <motion.button
      className={cls}
      style={style}
      disabled={disabled}
      whileTap={{ scale: disabled ? 1 : 0.97 }}
      onClick={() => { if (disabled) return; sfx.tap(); haptic(10); onClick?.(); }}
    >
      {children}
    </motion.button>
  );
}

export function IconButton({ children, onClick, label }: { children: ReactNode; onClick?: () => void; label: string }) {
  return (
    <motion.button className="icon-btn" aria-label={label} whileTap={{ scale: 0.88 }}
      onClick={() => { sfx.tap(); haptic(8); onClick?.(); }}>
      {children}
    </motion.button>
  );
}

/* ---------------- Barra superior ---------------- */
export function TopBar({ title, sub, onBack, right }: { title: string; sub?: string; onBack?: () => void; right?: ReactNode }) {
  return (
    <div className="topbar">
      {onBack && <IconButton label="Volver" onClick={onBack}>←</IconButton>}
      <div className="grow" style={{ minWidth: 0 }}>
        <h2 style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{title}</h2>
        {sub && <div className="sub">{sub}</div>}
      </div>
      {right}
    </div>
  );
}

/* ---------------- Transición entre pantallas ---------------- */
export function Screen({ children, k }: { children: ReactNode; k: string }) {
  return (
    <motion.div
      key={k}
      className="screen"
      initial={{ opacity: 0, y: 22, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -18, scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 260, damping: 26 }}
    >
      {children}
    </motion.div>
  );
}

/* ---------------- Toast de feedback ---------------- */
export type ToastKind = 'ok' | 'bad' | 'info';
export function Toast({ msg, kind }: { msg: string | null; kind: ToastKind }) {
  return (
    <AnimatePresence>
      {msg && (
        <motion.div
          className={`toast ${kind}`}
          initial={{ opacity: 0, y: 30, scale: 0.85 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -12, scale: 0.9 }}
          transition={{ type: 'spring', stiffness: 380, damping: 22 }}
        >
          {msg}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function useToast() {
  const [state, setState] = useState<{ msg: string | null; kind: ToastKind }>({ msg: null, kind: 'ok' });
  useEffect(() => {
    if (!state.msg) return;
    const t = setTimeout(() => setState((s) => ({ ...s, msg: null })), 1900);
    return () => clearTimeout(t);
  }, [state.msg]);
  const show = (msg: string, kind: ToastKind = 'ok') => setState({ msg, kind });
  return { toast: <Toast msg={state.msg} kind={state.kind} />, show };
}

/* ---------------- Indicador de racha ---------------- */
export function ComboFx({ combo }: { combo: number }) {
  return (
    <AnimatePresence>
      {combo >= 2 && (
        <motion.div className="combo"
          key={combo}
          initial={{ scale: 0.4, opacity: 0, rotate: -12 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          exit={{ scale: 1.5, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 400, damping: 14 }}
        >
          🔥 x{combo}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------------- Barra de progreso ---------------- */
export function Bar({ value, max, thin }: { value: number; max: number; thin?: boolean }) {
  const w = max ? Math.min(100, (value / max) * 100) : 0;
  return <div className={`bar ${thin ? 'thin' : ''}`}><i style={{ width: `${w}%` }} /></div>;
}

/* ---------------- Logo SuperPet ---------------- */
export function SuperPetLogo({ height = 30 }: { height?: number }) {
  return <img className="superpet-logo" src="./logo/superpet.png" alt="SuperPet" style={{ height }} />;
}

/* ---------------- Contador animado ---------------- */
export function Counter({ to, prefix = '' }: { to: number; prefix?: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const dur = 900;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / dur);
      setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <>{prefix}{n.toLocaleString('es-PE')}</>;
}

/* ---------------- Placa de logo (fondo según la tinta del logotipo) ---------------- */
export function LogoPlate({
  logo, name, onDark, h = 30, minW,
}: { logo: string; name: string; onDark: boolean; h?: number; minW?: number }) {
  return (
    <div style={{
      background: onDark ? '#10151D' : '#FFFFFF',
      border: onDark ? '1px solid rgba(255,255,255,.18)' : 'none',
      borderRadius: 11, padding: '6px 9px', minWidth: minW,
      display: 'grid', placeItems: 'center', flexShrink: 0,
    }}>
      <img src={logo} alt={name} style={{ height: h, maxWidth: minW ? minW - 18 : 96, objectFit: 'contain', display: 'block' }} />
    </div>
  );
}
