import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { CASES } from '../data/clients';
import type { ClientCase } from '../data/clients';
import { PROTOCOL, STEP_ORDER } from '../data/protocol';
import { LOYALTY } from '../data/catalog';
import { SPECIES_EMOJI } from '../data/brands';
import { applyTurn, buildActa, currentStep, newSim, pendingChecks } from '../game/salesEngine';
import type { Acta, SimState } from '../game/salesEngine';
import { resolveTurn, suggestions, aiAvailable } from '../ai/salesCoach';
import { BrandHero, Button, Counter, Screen, TopBar } from '../components/UI';
import { burst, bigWin } from '../components/fx';
import { sfx, haptic } from '../game/audio';

export interface RoleResult { xp: number; won: boolean; perfect: boolean; objections: number; cross: number; affiliated: boolean }

export default function RolePlay({ onExit, onFinish }: { onExit: () => void; onFinish: (r: RoleResult) => void }) {
  const [caso, setCaso] = useState<ClientCase | null>(null);
  if (!caso) return <CasePicker onExit={onExit} onPick={setCaso} />;
  return <Sim caso={caso} onExit={() => setCaso(null)} onFinish={onFinish} />;
}

/* ─────────────────── Elegir cliente ─────────────────── */
function CasePicker({ onExit, onPick }: { onExit: () => void; onPick: (c: ClientCase) => void }) {
  const dots = (n: number) => '●'.repeat(n) + '○'.repeat(3 - n);
  return (
    <Screen k="rp-pick">
      <TopBar title="Atención al Cliente" sub="Elige a quién vas a atender" onBack={onExit} />
      <div className="card card-tight stack" style={{ gap: 9 }}>
        <div className="hint">
          Un cliente real entra a tu tienda. <b>Conversa con él</b>: elige una respuesta o escríbela
          con tus palabras. Si no lo convences, se va — como en la vida real.
        </div>
        <div className="row wrap" style={{ gap: 5 }}>
          {PROTOCOL.map((p) => (
            <span key={p.id} className="pill" style={{ fontSize: 10, background: p.color, color: p.ink, border: 0 }}>
              {p.letter} · {p.label}
            </span>
          ))}
        </div>
        <div className="tiny">{aiAvailable ? '🤖 Cliente con IA activa' : '📋 Modo guionado (sin internet o sin API key)'}</div>
      </div>

      <div className="stack" style={{ gap: 9 }}>
        {CASES.map((c, i) => (
          <motion.button key={c.id} className="card card-tight row" style={{ textAlign: 'left', gap: 12 }}
            initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
            whileTap={{ scale: 0.97 }} onClick={() => { sfx.whoosh(); onPick(c); }}>
            <div style={{ fontSize: 36 }}>{c.avatar}</div>
            <div className="grow">
              <div className="row" style={{ gap: 6 }}>
                <h3 style={{ fontSize: 16 }}>{c.name}</h3>
                <span className="pill" style={{ fontSize: 9.5, padding: '2px 7px' }}>{SPECIES_EMOJI[c.species]}</span>
              </div>
              <div className="hint">{c.pet}</div>
              <div className="tiny" style={{ color: 'var(--gold)', marginTop: 3 }}>Dificultad {dots(c.level)}</div>
            </div>
            <div style={{ fontSize: 20, opacity: .5 }}>›</div>
          </motion.button>
        ))}
      </div>
    </Screen>
  );
}

/* ─────────────────── La simulación ─────────────────── */
function Sim({ caso, onExit, onFinish }: { caso: ClientCase; onExit: () => void; onFinish: (r: RoleResult) => void }) {
  const [sim, setSim] = useState<SimState>(() => newSim(caso));
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [acta, setActa] = useState<Acta | null>(null);
  const [showSug, setShowSug] = useState(true);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [sim.chat, busy]);

  const step = currentStep(sim);
  const stepIdx = STEP_ORDER.indexOf(sim.step);

  const send = async (msg: string) => {
    const clean = msg.trim();
    if (!clean || busy || sim.over) return;
    setBusy(true);
    setText('');
    sfx.select();
    haptic(10);

    const { result } = await resolveTurn(sim, clean);
    let next = applyTurn(sim, result, clean);

    // Evento de servicio a mitad de la atención
    if (caso.incident && !next.incidentShown && next.turns >= caso.incident.at && !next.over) {
      next = { ...next, incidentShown: true, chat: [...next.chat, { who: 'sys', text: `⚠️ ${caso.incident.text}` }] };
    }

    setSim(next);
    setBusy(false);

    if (result.interesDelta > 5) { sfx.correct(); burst(0.5, 0.4); }
    else if (result.interesDelta < -5) sfx.wrong();

    if (next.over) {
      const a = buildActa(next);
      setActa(a);
      if (a.ending === 'vendido') { bigWin(); sfx.win(); } else sfx.lose();
      onFinish({
        xp: a.xp,
        won: a.ending === 'vendido',
        perfect: a.ending === 'vendido' && next.interes >= 55 && a.stepScores.every((s) => s.done === s.total),
        objections: a.objectionsSolved,
        cross: a.ticket.length,
        affiliated: next.checks.fideliza.includes('qr'),
      });
    }
  };

  if (acta) return <ActaView acta={acta} caso={caso} sim={sim} onExit={onExit} />;

  const sug = suggestions(sim);

  return (
    <Screen k="rp-sim">
      <TopBar title={caso.name} sub={`${step.n} · ${step.label}`} onBack={onExit}
        right={<span className="pill" style={{ background: step.color, color: step.ink, border: 0 }}>{step.letter}</span>} />

      <div className="stepper">
        {PROTOCOL.map((p, k) => (
          <i key={p.id} className={sim.stepsDone.includes(p.id) ? 'done' : k === stepIdx ? 'now' : ''} />
        ))}
      </div>

      <div className="meters">
        <div className="meter">
          <div className="lbl"><span>INTERÉS</span><span style={{ color: sim.interes < 30 ? 'var(--bad)' : 'var(--ok)' }}>{sim.interes}</span></div>
          <div className={`bar thin ${sim.interes < 30 ? 'bad' : 'ok'}`}><i style={{ width: `${sim.interes}%` }} /></div>
        </div>
        <div className="meter">
          <div className="lbl"><span>CONFIANZA</span><span>{sim.confianza}</span></div>
          <div className="bar thin"><i style={{ width: `${sim.confianza}%` }} /></div>
        </div>
      </div>

      <div className="card card-tight stack" style={{ gap: 8, maxHeight: '46vh', overflowY: 'auto' }}>
        <div className="row" style={{ gap: 9 }}>
          <div style={{ fontSize: 30 }}>{caso.avatar}</div>
          <div className="grow">
            <div className="tiny">{caso.pet}</div>
            <div style={{ fontSize: 12, fontWeight: 800 }}>{caso.personality}</div>
          </div>
        </div>
        <hr className="sep" />
        <div className="chat">
          {sim.chat.map((l, k) => (
            <motion.div key={k} className={`bubble ${l.who}`}
              initial={{ opacity: 0, y: 12, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }}>
              {l.text}
            </motion.div>
          ))}
          {busy && (
            <div className="bubble client"><span className="typing"><i /><i /><i /></span></div>
          )}
          <div ref={endRef} />
        </div>
      </div>

      {sim.openObjection && (
        <div className="card card-tight" style={{ borderLeft: '5px solid var(--bad)', background: 'rgba(255,90,77,.10)' }}>
          <div className="tiny">OBJECIÓN SIN RESOLVER</div>
          <div style={{ fontSize: 13, fontWeight: 900 }}>“{sim.openObjection}”</div>
        </div>
      )}

      <div className="card card-tight stack" style={{ gap: 8 }}>
        <div className="row-between">
          <div className="tiny">PASO {step.n} · {step.label}</div>
          <button className="tiny" style={{ background: 'none', textDecoration: 'underline' }}
            onClick={() => { setShowSug(!showSug); sfx.tap(); }}>
            {showSug ? 'ocultar ideas' : 'ver ideas'}
          </button>
        </div>

        <AnimatePresence>
          {showSug && (
            <motion.div className="stack" style={{ gap: 7, overflow: 'hidden' }}
              initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
              {sug.map((s, k) => (
                <motion.button key={k} className="opt" style={{ fontSize: 13.5, padding: '12px 14px' }}
                  whileTap={{ scale: 0.98 }} disabled={busy} onClick={() => send(s)}>
                  {s}
                </motion.button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="stack" style={{ gap: 5 }}>
          <div className="tiny">TE FALTA</div>
          {pendingChecks(sim).map((c) => (
            <div key={c.key} className="hint">○ {c.label}</div>
          ))}
          {!pendingChecks(sim).length && <div className="hint" style={{ color: 'var(--ok)' }}>✅ Paso completo</div>}
        </div>

        <textarea className="field" placeholder="…o díselo con tus palabras" value={text}
          onChange={(e) => setText(e.target.value)} disabled={busy} rows={2} />
        <Button variant="primary" disabled={busy || !text.trim()} onClick={() => send(text)}>
          {busy ? 'El cliente está pensando…' : '💬 Decírselo'}
        </Button>
      </div>
    </Screen>
  );
}

/* ─────────────────── Acta de venta ─────────────────── */
function ActaView({ acta, caso, sim, onExit }: { acta: Acta; caso: ClientCase; sim: SimState; onExit: () => void }) {
  const won = acta.ending === 'vendido';
  return (
    <Screen k="rp-acta">
      <TopBar title="Acta de la atención" onBack={onExit} />

      <motion.div className="card center stack" initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
        <div style={{ fontSize: 60 }}>{won ? '🤝' : '🚪'}</div>
        <h1 style={{ fontSize: 22 }}>{won ? '¡VENTA CERRADA!' : 'EL CLIENTE SE FUE'}</h1>
        <div className="hint">{caso.name} · {caso.pet}</div>
        <div className="card card-tight" style={{ width: '100%', background: 'rgba(255,255,255,.06)' }}>
          <div style={{ fontSize: 14, fontWeight: 800, fontStyle: 'italic' }}>“{acta.reason}”</div>
        </div>
        <div style={{ fontSize: 40, fontWeight: 900, color: 'var(--gold)' }}>
          <Counter to={acta.xp} /> <span style={{ fontSize: 16 }}>XP</span>
        </div>
      </motion.div>

      <div className="card stack" style={{ gap: 10 }}>
        <h3 style={{ fontSize: 16 }}>Cómo cumpliste el protocolo</h3>
        {acta.stepScores.map((s) => (
          <div key={s.step} className="stack" style={{ gap: 4 }}>
            <div className="row-between">
              <span style={{ fontSize: 12.5, fontWeight: 900 }}>{s.label}</span>
              <span className="tiny" style={{ color: s.done === s.total ? 'var(--ok)' : undefined }}>{s.done}/{s.total}</span>
            </div>
            <div className="bar thin"><i style={{ width: `${(s.done / s.total) * 100}%`, background: s.color }} /></div>
          </div>
        ))}
      </div>

      {acta.ticket.length > 0 && (
        <div className="card card-tight stack" style={{ gap: 7 }}>
          <div className="tiny">SE LLEVÓ</div>
          <div className="row wrap" style={{ gap: 6 }}>
            {acta.ticket.map((t) => <span key={t} className="pill" style={{ fontSize: 11 }}>🛒 {t}</span>)}
          </div>
        </div>
      )}

      {acta.aciertos.length > 0 && (
        <div className="card card-tight stack" style={{ gap: 6, borderLeft: '5px solid var(--ok)' }}>
          <div className="tiny">LO QUE HICISTE BIEN</div>
          {acta.aciertos.map((a, i) => <div key={i} style={{ fontSize: 12.5, fontWeight: 700 }}>✅ {a}</div>)}
        </div>
      )}

      {acta.fallos.length > 0 && (
        <div className="card card-tight stack" style={{ gap: 6, borderLeft: '5px solid var(--gold)' }}>
          <div className="tiny">LO QUE PUEDES MEJORAR</div>
          {acta.fallos.map((a, i) => <div key={i} style={{ fontSize: 12.5, fontWeight: 700 }}>💡 {a}</div>)}
        </div>
      )}

      <div className="card stack" style={{ gap: 8 }}>
        <h3 style={{ fontSize: 15 }}>La marca de este caso</h3>
        <BrandHero brand={sim.brand} compact />
        {sim.brand.pairs.slice(0, 3).map((p, i) => (
          <div key={i} className="row" style={{ alignItems: 'flex-start', gap: 8 }}>
            <span style={{ fontSize: 16 }}>{p.icon}</span>
            <div><div style={{ fontSize: 12.5, fontWeight: 900 }}>{p.feature}</div><div className="hint">→ {p.benefit}</div></div>
          </div>
        ))}
        {!sim.checks.fideliza.includes('qr') && (
          <div className="hint" style={{ borderTop: '1px solid var(--line)', paddingTop: 8 }}>
            📲 Recuerda el paso 05: {LOYALTY.how}
          </div>
        )}
      </div>

      <Button variant="primary" onClick={onExit}>Atender a otro cliente</Button>
    </Screen>
  );
}
