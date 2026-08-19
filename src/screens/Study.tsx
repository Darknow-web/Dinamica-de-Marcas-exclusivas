import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { BRANDS, TIERS } from '../data/brands';
import type { Tier } from '../data/brands';
import { STAGES, TOY_SIZES, TOY_TYPES, TOY_SAFETY, TOY_IMPORTANCE } from '../data/toys';
import type { Stage } from '../data/toys';
import { PROTOCOL } from '../data/roleplay';
import { Screen, TopBar, LogoPlate } from '../components/UI';
import { sfx } from '../game/audio';

type Tab = 'marcas' | 'piramide' | 'juguetes' | 'protocolo';
const ORDER: Tier[] = ['holistico', 'natural', 'superpremium', 'premium', 'mainstream'];
const STAGE_KEYS: Stage[] = ['cachorro', 'joven', 'adulto', 'senior'];

export default function Study({ onExit }: { onExit: () => void }) {
  const [tab, setTab] = useState<Tab>('marcas');
  const [open, setOpen] = useState<string | null>(BRANDS[0].id);

  return (
    <Screen k="study">
      <TopBar title="Estudiar" sub="Todo el material, siempre a la mano" onBack={onExit} />

      <div className="scroll-x">
        {([['marcas', '🏷️ Marcas'], ['piramide', '🔺 Pirámide'], ['juguetes', '🧸 Juguetes'], ['protocolo', '🎭 Protocolo']] as [Tab, string][])
          .map(([k, label]) => (
            <button key={k} className={`chip ${tab === k ? 'on' : ''}`} onClick={() => { setTab(k); sfx.tap(); }}>{label}</button>
          ))}
      </div>

      {tab === 'marcas' && (
        <div className="stack" style={{ gap: 9 }}>
          {BRANDS.map((b) => {
            const isOpen = open === b.id;
            return (
              <div key={b.id} className="card card-tight stack" style={{ gap: 10, padding: 10 }}>
                <button className="brand-hero" style={{ background: `linear-gradient(120deg, ${b.color}, ${b.color2})`, padding: 9, width: '100%' }}
                  onClick={() => { setOpen(isOpen ? null : b.id); sfx.tap(); }}>
                  <LogoPlate logo={b.logo} name={b.name} onDark={b.logoOnDark} h={26} minW={98} />
                  <div className="grow" style={{ textAlign: 'left', minWidth: 0 }}>
                    <div style={{ fontWeight: 900, fontSize: 14, color: '#fff', textShadow: '0 1px 4px rgba(0,0,0,.55)' }}>{b.name}</div>
                    <div style={{ fontSize: 10.5, fontWeight: 800, color: '#fff', opacity: 0.92 }}>
                      {TIERS[b.tier].label} · {b.species === 'ambos' ? 'perro y gato' : b.species}
                    </div>
                  </div>
                  <span style={{ color: '#fff', fontSize: 18 }}>{isOpen ? '▾' : '▸'}</span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div className="stack" style={{ overflow: 'hidden' }}
                      initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                      <div className="hint">{b.tagline}</div>
                      <img className="prod-shot" src={b.product} alt={`Presentaciones ${b.name}`} />
                      <div className="tiny">CARACTERÍSTICA → BENEFICIO</div>
                      {b.pairs.map((p, i) => (
                        <div key={i} className="row" style={{ alignItems: 'flex-start', gap: 8 }}>
                          <span style={{ fontSize: 17 }}>{p.icon}</span>
                          <div className="grow">
                            <div style={{ fontSize: 12.5, fontWeight: 900 }}>{i + 1}. {p.feature}</div>
                            <div className="hint">→ {p.benefit}</div>
                          </div>
                        </div>
                      ))}
                      <hr className="sep" />
                      <div className="tiny">PRESENTACIONES</div>
                      <div className="row wrap" style={{ gap: 6 }}>
                        {b.presentations.map((p) => <span key={p} className="pill" style={{ fontSize: 11 }}>{p}</span>)}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'piramide' && (
        <div className="stack">
          <div className="card card-tight hint">La pirámide ordena nuestras marcas exclusivas de mayor volumen (abajo) a mayor especialización (arriba).</div>
          {ORDER.map((t) => (
            <motion.div key={t} className="card card-tight stack" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
              style={{ borderLeft: `6px solid ${TIERS[t].color}`, gap: 8 }}>
              <div className="row-between">
                <span className="pyr-label" style={{ background: TIERS[t].color, color: TIERS[t].text }}>{TIERS[t].label}</span>
              </div>
              <div className="hint">{TIERS[t].desc}</div>
              <div className="row wrap" style={{ gap: 8 }}>
                {BRANDS.filter((b) => b.tier === t).map((b) => (
                  <div key={b.id} className={`brand-chip ${b.logoOnDark ? 'dark' : ''}`}>
                    <img src={b.logo} alt={b.name} />
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {tab === 'juguetes' && (
        <div className="stack">
          <div className="card stack">
            <h3 style={{ fontSize: 16 }}>¿Por qué son importantes?</h3>
            {TOY_IMPORTANCE.map((t, i) => (
              <div key={i} className="row"><span style={{ fontSize: 20 }}>{t.icon}</span><span style={{ fontSize: 13, fontWeight: 700 }}>{t.text}</span></div>
            ))}
          </div>

          {STAGE_KEYS.map((s) => (
            <div key={s} className="card card-tight stack" style={{ borderLeft: `6px solid ${STAGES[s].color}`, gap: 8 }}>
              <h3 style={{ fontSize: 16 }}>{STAGES[s].emoji} {STAGES[s].label} <span className="tiny">({STAGES[s].range})</span></h3>
              <div className="hint">⚠️ {STAGES[s].tip}</div>
            </div>
          ))}

          <div className="card stack">
            <h3 style={{ fontSize: 16 }}>Tipos de juguetes y sus beneficios</h3>
            {TOY_TYPES.map((t) => (
              <div key={t.type} className="row" style={{ alignItems: 'flex-start' }}>
                <span style={{ fontSize: 20 }}>{t.icon}</span>
                <div><div style={{ fontSize: 13, fontWeight: 900 }}>{t.type}</div><div className="hint">{t.benefit}</div></div>
              </div>
            ))}
          </div>

          <div className="card stack">
            <h3 style={{ fontSize: 16 }}>Según el tamaño del perro</h3>
            {(['pequeno', 'mediano', 'grande'] as const).map((k) => (
              <div key={k} className="stack" style={{ gap: 4 }}>
                <div style={{ fontSize: 13, fontWeight: 900 }}>{TOY_SIZES[k].emoji} {TOY_SIZES[k].label} · {TOY_SIZES[k].range}</div>
                {TOY_SIZES[k].rules.map((r) => <div key={r} className="hint">• {r}</div>)}
                <div className="hint">Ejemplos: {TOY_SIZES[k].examples}</div>
              </div>
            ))}
          </div>

          <div className="card stack">
            <h3 style={{ fontSize: 16 }}>Seguridad</h3>
            {TOY_SAFETY.filter((s) => s.safe).map((s) => (
              <div key={s.text} className="row"><span>✅</span><span style={{ fontSize: 13, fontWeight: 700 }}>{s.text}</span></div>
            ))}
          </div>
        </div>
      )}

      {tab === 'protocolo' && (
        <div className="stack">
          <div className="card card-tight hint">Los 6 pasos que seguimos en tienda con cada cliente.</div>
          {PROTOCOL.map((p, i) => (
            <motion.div key={p.key} className="card card-tight row" initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06 }} style={{ gap: 12 }}>
              <div style={{ fontSize: 30 }}>{p.icon}</div>
              <div className="grow">
                <div style={{ fontSize: 15, fontWeight: 900 }}>{i + 1}. {p.label}</div>
                <div className="hint">{PROTO_TIPS[i]}</div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </Screen>
  );
}

const PROTO_TIPS = [
  'Saluda con nombre y una pregunta abierta sobre la mascota. Sonríe y acompaña.',
  'Pregunta edad, tamaño, alimento actual y el problema concreto. Sin indagar no puedes recomendar.',
  'Conecta la necesidad con la característica y su beneficio de la marca correcta.',
  'Suma snack, juguete o accesorio que complemente lo que ya eligió.',
  'Explica el beneficio de afiliarse en una frase corta y hazlo tú mismo.',
  'Resume la compra, explica el uso (transición de 7 días) y despide invitando a volver.',
];
