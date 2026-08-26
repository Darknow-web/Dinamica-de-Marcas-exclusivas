import { motion } from 'framer-motion';
import type { Emblem as EmblemData } from '../net/types';
import { EMBLEM_ICONS, EMBLEM_SHAPES, TEAM_COLORS } from '../game/teams';
import { sfx } from '../game/audio';

/** Contorno de cada forma del escudo */
const CLIP: Record<EmblemData['shape'], string> = {
  shield: 'polygon(50% 0, 100% 14%, 100% 62%, 50% 100%, 0 62%, 0 14%)',
  circle: 'circle(50% at 50% 50%)',
  diamond: 'polygon(50% 0, 100% 50%, 50% 100%, 0 50%)',
  star: 'polygon(50% 0, 62% 36%, 100% 38%, 70% 60%, 80% 96%, 50% 76%, 20% 96%, 30% 60%, 0 38%, 38% 36%)',
};

export function Emblem({ emblem, size = 44 }: { emblem?: EmblemData; size?: number }) {
  const e = emblem ?? { shape: 'shield' as const, color: '#C4241A', icon: '🐾' };
  return (
    <div
      aria-hidden
      style={{
        width: size, height: size, flexShrink: 0,
        background: e.color, clipPath: CLIP[e.shape],
        display: 'grid', placeItems: 'center',
        fontSize: Math.round(size * (e.shape === 'star' ? 0.34 : 0.44)),
        lineHeight: 1,
      }}
    >
      {e.icon}
    </div>
  );
}

/** Constructor de escudo: forma, color y símbolo */
export function EmblemPicker({
  emblem, onChange, disabled,
}: { emblem: EmblemData; onChange: (e: EmblemData) => void; disabled?: boolean }) {
  const pick = (patch: Partial<EmblemData>) => {
    if (disabled) return;
    sfx.select();
    onChange({ ...emblem, ...patch });
  };

  return (
    <div className="stack" style={{ gap: 14 }}>
      <div className="center"><Emblem emblem={emblem} size={92} /></div>

      <div className="stack" style={{ gap: 7 }}>
        <div className="tiny">FORMA</div>
        <div className="row" style={{ gap: 8 }}>
          {EMBLEM_SHAPES.map((s) => (
            <motion.button key={s} whileTap={{ scale: 0.92 }} disabled={disabled}
              className={`emb-opt ${emblem.shape === s ? 'on' : ''}`}
              aria-label={`Forma ${s}`} aria-pressed={emblem.shape === s}
              onClick={() => pick({ shape: s })}>
              <span style={{
                width: 26, height: 26, background: 'currentColor', clipPath: CLIP[s], display: 'block',
              }} />
            </motion.button>
          ))}
        </div>
      </div>

      <div className="stack" style={{ gap: 7 }}>
        <div className="tiny">COLOR</div>
        <div className="row wrap" style={{ gap: 8 }}>
          {TEAM_COLORS.map((c) => (
            <motion.button key={c.id} whileTap={{ scale: 0.9 }} disabled={disabled}
              className={`emb-swatch ${emblem.color === c.color ? 'on' : ''}`}
              style={{ background: c.color }} aria-label={c.label} aria-pressed={emblem.color === c.color}
              onClick={() => pick({ color: c.color })} />
          ))}
        </div>
      </div>

      <div className="stack" style={{ gap: 7 }}>
        <div className="tiny">SÍMBOLO</div>
        <div className="emb-icons">
          {EMBLEM_ICONS.map((i) => (
            <motion.button key={i} whileTap={{ scale: 0.88 }} disabled={disabled}
              className={`emb-opt ${emblem.icon === i ? 'on' : ''}`}
              aria-label={`Símbolo ${i}`} aria-pressed={emblem.icon === i}
              onClick={() => pick({ icon: i })}>
              <span style={{ fontSize: 20 }}>{i}</span>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}
