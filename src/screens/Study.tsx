import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { BRANDS, SPECIES_EMOJI, SPECIES_LABEL } from '../data/brands';
import type { Species } from '../data/brands';
import { TIERS, TIER_ORDER } from '../data/tiers';
import { SLOTS } from '../data/positioning';
import { PROTOCOL, SDOMMA } from '../data/protocol';
import { CATALOG, LOYALTY } from '../data/catalog';
import { BrandHero, LogoPlate, Screen, TopBar } from '../components/UI';
import { sfx } from '../game/audio';

type Tab = 'marcas' | 'piramide' | 'posicion' | 'protocolo' | 'cruzada';

export default function Study({ onExit }: { onExit: () => void }) {
  const [tab, setTab] = useState<Tab>('marcas');
  const [sp, setSp] = useState<Species>('perro');
  const [open, setOpen] = useState<string | null>(null);

  const tabs: [Tab, string][] = [
    ['marcas', '🏷️ Marcas'], ['piramide', '🔺 Pirámide'], ['posicion', '🗺️ Posición'],
    ['protocolo', '🎭 SDOMMA'], ['cruzada', '🛒 Cruzada'],
  ];

  return (
    <Screen k="study">
      <TopBar title="Estudiar" sub="Todo el material, siempre a la mano" onBack={onExit} />
      <div className="scroll-x">
        {tabs.map(([k, label]) => (
          <button key={k} className={`chip ${tab === k ? 'on' : ''}`} onClick={() => { setTab(k); sfx.tap(); }}>{label}</button>
        ))}
      </div>

      {(tab === 'marcas' || tab === 'piramide' || tab === 'posicion') && (
        <div className="row" style={{ gap: 8 }}>
          {(['perro', 'gato'] as Species[]).map((s) => (
            <button key={s} className={`chip grow ${sp === s ? 'on' : ''}`} style={{ padding: '10px 0' }}
              onClick={() => { setSp(s); sfx.tap(); }}>
              {SPECIES_EMOJI[s]} {SPECIES_LABEL[s]}
            </button>
          ))}
        </div>
      )}

      {/* ─────────── Marcas ─────────── */}
      {tab === 'marcas' && (
        <div className="stack" style={{ gap: 9 }}>
          {BRANDS.filter((b) => b.species === sp).map((b) => {
            const isOpen = open === b.id;
            return (
              <div key={b.id} className="card card-tight stack" style={{ gap: 10, padding: 10 }}>
                <button style={{ background: 'none', padding: 0, width: '100%' }}
                  onClick={() => { setOpen(isOpen ? null : b.id); sfx.tap(); }}>
                  <BrandHero brand={b} sub={`${TIERS[b.tier].label} · ${b.presentations.join(' · ')}`} compact />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div className="stack" style={{ overflow: 'hidden' }}
                      initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                      <img className="prod-shot" src={b.product} alt={`Presentaciones ${b.name}`} />
                      <div className="tiny">INGREDIENTE → BENEFICIO</div>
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

      {/* ─────────── Pirámide ─────────── */}
      {tab === 'piramide' && (
        <div className="stack">
          <div className="card card-tight hint">
            La pirámide ordena el portafolio según el tipo de cliente, de la base (calidad/precio) a la cima (hipoalergénico).
          </div>
          {[...TIER_ORDER].reverse().map((t) => {
            const info = TIERS[t];
            const list = BRANDS.filter((b) => b.tier === t && b.species === sp);
            return (
              <motion.div key={t} className="card card-tight stack" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
                style={{ borderLeft: `6px solid ${info.color}`, gap: 8 }}>
                <span className="pyr-label" style={{ background: info.color, color: info.ink, alignSelf: 'flex-start' }}>
                  {info.emoji} {info.label}
                </span>
                <div className="hint">{info.desc}</div>
                <div className="row wrap" style={{ gap: 7 }}>
                  {list.map((b) => <LogoPlate key={b.id} logo={b.logo} name={b.name} color={b.color} ink={b.logoInk} h={22} minW={94} />)}
                  {!list.length && <span className="tiny">Sin marcas en este nivel para {SPECIES_LABEL[sp].toLowerCase()}.</span>}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* ─────────── Posicionamiento ─────────── */}
      {tab === 'posicion' && (
        <div className="stack">
          <div className="card card-tight hint">
            Dónde está cada marca nuestra y contra quién compite en la góndola.
          </div>
          {SLOTS.map((s) => {
            const ours = (s.ours[sp] ?? []).map((fam) => BRANDS.find((b) => b.family === fam && b.species === sp)!).filter(Boolean);
            const rivals = s.rivals[sp] ?? [];
            return (
              <div key={s.id} className="card card-tight stack" style={{ gap: 8 }}>
                <div className="row-between">
                  <h3 style={{ fontSize: 15 }}>{s.label}</h3>
                  <span className="pill" style={{ fontSize: 10 }}>{s.group}</span>
                </div>
                {ours.length > 0 ? (
                  <div className="row wrap" style={{ gap: 7 }}>
                    {ours.map((b) => <LogoPlate key={b.id} logo={b.logo} name={b.name} color={b.color} ink={b.logoInk} h={20} minW={88} />)}
                  </div>
                ) : (
                  <div className="tiny">No tenemos marca exclusiva en esta casilla.</div>
                )}
                <div className="tiny">COMPETENCIA</div>
                <div className="row wrap" style={{ gap: 5 }}>
                  {rivals.map((r) => <span key={r} className="pill" style={{ fontSize: 10.5 }}>{r}</span>)}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ─────────── Protocolo ─────────── */}
      {tab === 'protocolo' && (
        <div className="stack">
          <div className="card stack" style={{ gap: 8 }}>
            <h3 style={{ fontSize: 16 }}>El modelo SDOMMA</h3>
            <div className="row wrap" style={{ gap: 6 }}>
              {SDOMMA.map((x, i) => (
                <div key={i} className="stack center" style={{ gap: 3, minWidth: 78 }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: '50%', background: x.color, color: '#fff',
                    display: 'grid', placeItems: 'center', fontFamily: 'Baloo 2', fontSize: 22, fontWeight: 800,
                  }}>{x.letter}</div>
                  <div className="tiny" style={{ fontSize: 9.5, lineHeight: 1.2 }}>{x.motto}</div>
                </div>
              ))}
            </div>
          </div>

          {PROTOCOL.map((p, i) => (
            <motion.div key={p.id} className="card card-tight stack" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }} style={{ borderLeft: `6px solid ${p.color}`, gap: 8 }}>
              <div className="row">
                <div style={{
                  width: 36, height: 36, minWidth: 36, borderRadius: 12, background: p.color, color: p.ink,
                  display: 'grid', placeItems: 'center', fontFamily: 'Baloo 2', fontSize: 15, fontWeight: 800,
                }}>{p.n}</div>
                <div className="grow">
                  <div style={{ fontSize: 15.5, fontWeight: 900 }}>{p.label}</div>
                  <div className="tiny">{p.letter} · {p.motto}</div>
                </div>
              </div>
              {p.must.map((m, k) => <div key={k} className="hint">❖ {m}</div>)}
              <div className="card card-light card-tight" style={{ fontSize: 12.5, fontWeight: 700, fontStyle: 'italic' }}>
                “{p.script}”
              </div>
            </motion.div>
          ))}

          <div className="card stack" style={{ gap: 6, borderLeft: '6px solid var(--sd-m)' }}>
            <h3 style={{ fontSize: 15 }}>📲 {LOYALTY.name}</h3>
            <div className="hint">{LOYALTY.how}</div>
            {LOYALTY.perks.map((x, i) => <div key={i} className="hint">• {x}</div>)}
            <div className="hint" style={{ color: 'var(--bad)' }}>⚠️ {LOYALTY.wrong}</div>
          </div>
        </div>
      )}

      {/* ─────────── Venta cruzada ─────────── */}
      {tab === 'cruzada' && (
        <div className="stack">
          <div className="card card-tight hint">
            Lo que puedes sumar a la venta del alimento. Elige siempre lo que refuerce el beneficio que el cliente busca.
          </div>
          {Array.from(new Set(CATALOG.map((c) => c.category))).map((cat) => (
            <div key={cat} className="card card-tight stack" style={{ gap: 8 }}>
              <h3 style={{ fontSize: 15 }}>{cat}</h3>
              {CATALOG.filter((c) => c.category === cat).map((c) => (
                <div key={c.id} className="row" style={{ alignItems: 'flex-start', gap: 8 }}>
                  <span style={{ fontSize: 19 }}>{c.emoji}</span>
                  <div className="grow">
                    <div style={{ fontSize: 12.5, fontWeight: 900 }}>
                      {c.name}
                      <span className="tiny" style={{ marginLeft: 6 }}>
                        {c.species === 'ambos' ? '🐶🐱' : c.species.map((s) => SPECIES_EMOJI[s]).join('')}
                      </span>
                    </div>
                    <div className="hint">{c.pitch}</div>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </Screen>
  );
}
