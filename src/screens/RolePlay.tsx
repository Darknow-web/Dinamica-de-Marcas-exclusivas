import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { CASES } from '../data/clients';
import type { ClientCase } from '../data/clients';
import { PROTOCOL } from '../data/protocol';
import { LOYALTY } from '../data/catalog';
import { SPECIES_EMOJI } from '../data/brands';
import { optionsFor } from '../data/dialogue';
import type { DialogueOption } from '../data/dialogue';
import { buildActa, chooseOption, currentStep, newSim, pendingChecks } from '../game/salesEngine';
import type { Acta, SimState } from '../game/salesEngine';
import { aiAvailable } from '../ai/salesCoach';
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
      <div className="card stack" style={{ gap: 10 }}>
        <div className="hint">
          Un cliente entra a tu tienda. <b>Conversa con él</b> eligiendo qué le dices en cada momento.
          Cada decisión cambia lo que te responde. Si no lo convences, se va.
        </div>
        <div className="row wrap" style={{ gap: 5 }}>
          {PROTOCOL.map((p) => (
            <span key={p.id} className="pill pill-solid" style={{ fontSize: 10, background: p.color, color: p.ink }}>
              {p.letter} · {p.label}
            </span>
          ))}
        </div>
        {aiAvailable && <div className="tiny">🤖 Cliente con IA activa: también podrás escribirle libremente.</div>}
      </div>

      <div className="stack" style={{ gap: 9 }}>
        {CASES.map((c, i) => (
          <motion.button key={c.id} className="card card-tight row" style={{ textAlign: 'left', gap: 12 }}
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
            whileTap={{ scale: 0.97 }} onClick={() => { sfx.whoosh(); onPick(c); }}>
            <div style={{ fontSize: 36 }}>{c.avatar}</div>
            <div className="grow">
              <div className="row" style={{ gap: 6 }}>
                <h3 style={{ fontSize: 16 }}>{c.name}</h3>
                <span className="pill" style={{ fontSize: 10, padding: '2px 8px' }}>{SPECIES_EMOJI[c.species]}</span>
              </div>
              <div className="hint">{c.pet}</div>
              <div className="tiny" style={{ color: 'var(--red)', marginTop: 3 }}>Dificultad {dots(c.level)}</div>
            </div>
            <div style={{ fontSize: 20, color: 'var(--ink-faint)' }}>›</div>
          </motion.button>
        ))}
      </div>
    </Screen>
  );
}

/* ─────────────────── La simulación ─────────────────── */
function Sim({ caso, onExit, onFinish }: { caso: ClientCase; onExit: () => void; onFinish: (r: RoleResult) => void }) {
  const [sim, setSim] = useState<SimState>(() => newSim(caso));
  const [busy, setBusy] = useState(false);
  const [acta, setActa] = useState<Acta | null>(null);
  const [lastNote, setLastNote] = useState<{ note: string; good: boolean } | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [sim.chat, busy]);

  const step = currentStep(sim);
  const options = optionsFor(caso, sim.step, sim.checks[sim.step], sim.openObjection, sim.used);

  const pick = (o: DialogueOption) => {
    if (busy || sim.over) return;
    setBusy(true);
    haptic(o.quality === 'good' ? [10, 40, 12] : [24, 60, 24]);
    if (o.quality === 'good') { sfx.correct(); burst(0.5, 0.45); } else sfx.wrong();

    let next = chooseOption(sim, o);
    setLastNote({ note: o.note, good: o.quality === 'good' });

    if (caso.incident && !next.incidentShown && next.turns >= caso.incident.at && !next.over) {
      next = { ...next, incidentShown: true, chat: [...next.chat, { who: 'sys', text: `⚠️ ${caso.incident.text}` }] };
    }

    setTimeout(() => {
      setSim(next);
      setBusy(false);
      if (next.over) {
        const a = buildActa(next);
        setActa(a);
        if (a.ending === 'vendido') { bigWin(); sfx.win(); } else sfx.lose();
        onFinish({
          xp: a.xp,
          won: a.ending === 'vendido',
          perfect: a.ending === 'vendido' && a.stepScores.every((x) => x.done === x.total),
          objections: a.objectionsSolved,
          cross: a.ticket.length,
          affiliated: next.checks.fideliza.includes('qr'),
        });
      }
    }, 520);
  };

  if (acta) return <ActaView acta={acta} caso={caso} sim={sim} onExit={onExit} />;

  const objecting = sim.openObjection !== null;

  return (
    <Screen k="rp-sim">
      <TopBar title={caso.name} sub={`${step.n} · ${step.label}`} onBack={onExit}
        right={<span className="pill pill-solid" style={{ background: step.color, color: step.ink }}>{step.letter}</span>} />

      <div className="stepper">
        {PROTOCOL.map((p) => (
          <i key={p.id} className={sim.stepsDone.includes(p.id) ? 'done' : p.id === sim.step ? 'now' : ''} />
        ))}
      </div>

      <div className="meters">
        <div className="meter">
          <div className="lbl"><span>INTERÉS</span><span style={{ color: sim.interes < 35 ? 'var(--bad)' : 'var(--ok)' }}>{sim.interes}</span></div>
          <div className={`bar thin ${sim.interes < 35 ? 'bad' : 'ok'}`}><i style={{ width: `${sim.interes}%` }} /></div>
        </div>
        <div className="meter">
          <div className="lbl"><span>CONFIANZA</span><span>{sim.confianza}</span></div>
          <div className="bar thin"><i style={{ width: `${sim.confianza}%`, background: 'var(--sd-a)' }} /></div>
        </div>
      </div>

      <div className="card card-tight stack" style={{ gap: 9, maxHeight: '44vh', overflowY: 'auto' }}>
        <div className="row" style={{ gap: 9 }}>
          <div style={{ fontSize: 28 }}>{caso.avatar}</div>
          <div className="grow">
            <div className="tiny">{caso.pet}</div>
            <div style={{ fontSize: 12, fontWeight: 800 }}>{caso.personality}</div>
          </div>
        </div>
        <hr className="sep" />
        <div className="chat">
          {sim.chat.map((l, k) => (
            <motion.div key={k} className={`bubble ${l.who}`}
              initial={{ opacity: 0, y: 10, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }}>
              {l.text}
            </motion.div>
          ))}
          {busy && <div className="bubble client"><span className="typing"><i /><i /><i /></span></div>}
          <div ref={endRef} />
        </div>
      </div>

      <AnimatePresence>
        {lastNote && (
          <motion.div key={lastNote.note} className="card card-tight"
            initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            style={{ borderLeft: `6px solid ${lastNote.good ? 'var(--ok)' : 'var(--bad)'}`, background: lastNote.good ? 'var(--ok-soft)' : 'var(--bad-soft)' }}>
            <div className="tiny">{lastNote.good ? 'BIEN HECHO' : 'OJO CON ESTO'}</div>
            <div style={{ fontSize: 12.5, fontWeight: 800 }}>{lastNote.note}</div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="card stack" style={{ gap: 10 }}>
        <div className="row-between">
          <div className="tiny">{objecting ? 'RESPONDE LA OBJECIÓN' : `PASO ${step.n} · ${step.label.toUpperCase()}`}</div>
          {!objecting && <span className="tiny">{sim.checks[sim.step].length}/{step.checklist.length}</span>}
        </div>

        {!objecting && pendingChecks(sim).length > 0 && (
          <div className="stack" style={{ gap: 4 }}>
            {pendingChecks(sim).map((c) => <div key={c.key} className="hint">○ {c.label}</div>)}
          </div>
        )}

        <div className="stack" style={{ gap: 9 }}>
          {options.map((o) => (
            <motion.button key={o.id} className="opt" whileTap={{ scale: 0.98 }} disabled={busy} onClick={() => pick(o)}>
              {o.text}
            </motion.button>
          ))}
        </div>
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

      <motion.div className="card center stack" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
        <div style={{ fontSize: 58 }}>{won ? '🤝' : '🚪'}</div>
        <h1 style={{ fontSize: 23, color: won ? 'var(--ok)' : 'var(--bad)' }}>
          {won ? '¡VENTA CERRADA!' : 'EL CLIENTE SE FUE'}
        </h1>
        <div className="hint">{caso.name} · {caso.pet}</div>
        <div className="card-quote" style={{ width: '100%' }}>{acta.reason}</div>
        <div style={{ fontSize: 40, fontWeight: 900, color: 'var(--red)', fontFamily: 'Baloo 2' }}>
          <Counter to={acta.xp} /> <span style={{ fontSize: 16 }}>XP</span>
        </div>
      </motion.div>

      <div className="card stack" style={{ gap: 11 }}>
        <h3 style={{ fontSize: 16 }}>Cómo cumpliste el protocolo</h3>
        {acta.stepScores.map((s) => (
          <div key={s.step} className="stack" style={{ gap: 5 }}>
            <div className="row-between">
              <span style={{ fontSize: 12.5, fontWeight: 900 }}>{s.label}</span>
              <span className="tiny" style={{ color: s.done === s.total ? 'var(--ok)' : 'var(--ink-dim)' }}>{s.done}/{s.total}</span>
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
        <div className="card card-tight stack" style={{ gap: 6, borderLeft: '6px solid var(--ok)' }}>
          <div className="tiny">LO QUE HICISTE BIEN</div>
          {acta.aciertos.map((a, i) => <div key={i} style={{ fontSize: 12.5, fontWeight: 700 }}>✅ {a}</div>)}
        </div>
      )}

      {acta.fallos.length > 0 && (
        <div className="card card-tight stack" style={{ gap: 6, borderLeft: '6px solid var(--gold-bright)' }}>
          <div className="tiny">LO QUE PUEDES MEJORAR</div>
          {acta.fallos.map((a, i) => <div key={i} style={{ fontSize: 12.5, fontWeight: 700 }}>💡 {a}</div>)}
        </div>
      )}

      <div className="card stack" style={{ gap: 9 }}>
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
