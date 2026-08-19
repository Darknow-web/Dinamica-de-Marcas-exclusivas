import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { BRANDS, SPECIES_EMOJI, SPECIES_LABEL } from '../data/brands';
import type { Brand, Species } from '../data/brands';
import { TIERS } from '../data/tiers';
import { Bar, BrandHero, Button, ComboFx, Counter, LogoPlate, Screen, TopBar, useToast } from '../components/UI';
import { burst, bigWin } from '../components/fx';
import { sfx, haptic } from '../game/audio';
import { shuffle, fmtTime } from '../game/utils';

type Side = 'f' | 'b';
interface Item { key: string; idx: number; side: Side; text: string; icon: string }

const TIME = 90;

export default function MatchGame({
  onExit, onFinish, mastered,
}: {
  onExit: () => void;
  onFinish: (r: { brandId: string; xp: number; perfect: boolean; combo: number }) => void;
  mastered: string[];
}) {
  const [brand, setBrand] = useState<Brand | null>(null);
  if (!brand) return <BrandPicker onExit={onExit} onPick={setBrand} mastered={mastered} />;
  return <MatchBoard brand={brand} onExit={() => setBrand(null)} onFinish={onFinish} />;
}

/* ------------------------------------------------------------------ */
function BrandPicker({ onExit, onPick, mastered }: { onExit: () => void; onPick: (b: Brand) => void; mastered: string[] }) {
  const [sp, setSp] = useState<Species>('perro');
  const list = BRANDS.filter((b) => b.species === sp);

  return (
    <Screen k="pick">
      <TopBar title="Relaciona la Ficha" sub="Elige la marca con la que quieres jugar" onBack={onExit} />
      <div className="card card-tight hint">
        Igual que con las cartillas: te damos los <b>ingredientes</b> y los <b>beneficios</b> desordenados.
        Únelos correctamente antes de que se acabe el tiempo. 🔗
      </div>

      <div className="row" style={{ gap: 8 }}>
        {(['perro', 'gato'] as Species[]).map((s) => (
          <button key={s} className={`chip grow ${sp === s ? 'on' : ''}`} style={{ padding: '12px 0', fontSize: 15 }}
            onClick={() => { setSp(s); sfx.select(); }}>
            {SPECIES_EMOJI[s]} {SPECIES_LABEL[s]}
          </button>
        ))}
      </div>

      <div className="stack" style={{ gap: 8 }}>
        {list.map((b, i) => {
          const t = TIERS[b.tier];
          const done = mastered.includes(b.id);
          return (
            <motion.button key={b.id} className="brand-hero"
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              whileTap={{ scale: 0.97 }}
              style={{ background: `linear-gradient(120deg, ${b.color}, ${b.color2})` }}
              onClick={() => { sfx.whoosh(); onPick(b); }}>
              <LogoPlate logo={b.logo} name={b.name} color={b.color} ink={b.logoInk} h={30} minW={104} />
              <div className="grow" style={{ textAlign: 'left' }}>
                <div style={{ fontWeight: 900, fontSize: 14.5, color: '#fff', textShadow: '0 1px 5px rgba(0,0,0,.6)' }}>{b.name}</div>
                <div className="row" style={{ gap: 5, marginTop: 3 }}>
                  <span style={{
                    fontSize: 9.5, fontWeight: 900, padding: '2px 7px', borderRadius: 999,
                    background: t.color, color: t.ink, letterSpacing: .3,
                  }}>{t.label.toUpperCase()}</span>
                  <span style={{ fontSize: 10.5, fontWeight: 800, color: '#fff', opacity: .92 }}>
                    {b.presentations.join(' · ')}
                  </span>
                </div>
              </div>
              <div style={{ fontSize: 22 }}>{done ? '✅' : '▶'}</div>
            </motion.button>
          );
        })}
      </div>
    </Screen>
  );
}

/* ------------------------------------------------------------------ */
function MatchBoard({
  brand, onExit, onFinish,
}: {
  brand: Brand;
  onExit: () => void;
  onFinish: (r: { brandId: string; xp: number; perfect: boolean; combo: number }) => void;
}) {
  const [left, setLeft] = useState<Item[]>([]);
  const [right, setRight] = useState<Item[]>([]);
  const [sel, setSel] = useState<Item | null>(null);
  const [solved, setSolved] = useState<number[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [time, setTime] = useState(TIME);
  const [done, setDone] = useState(false);
  const [score, setScore] = useState(0);
  const { toast, show } = useToast();
  const lock = useRef(false);
  const solvedCount = useRef(0);

  useEffect(() => {
    setLeft(shuffle(brand.pairs.map((p, i) => ({ key: `f${i}`, idx: i, side: 'f' as Side, text: p.feature, icon: p.icon }))));
    setRight(shuffle(brand.pairs.map((p, i) => ({ key: `b${i}`, idx: i, side: 'b' as Side, text: p.benefit, icon: '✨' }))));
  }, [brand]);

  useEffect(() => { solvedCount.current = solved.length; }, [solved]);

  useEffect(() => {
    if (done) return;
    const t = setInterval(() => {
      setTime((s) => {
        if (s <= 1) { clearInterval(t); return 0; }
        if (s <= 6) sfx.tick();
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [done]);

  useEffect(() => {
    if (time === 0 && !done) finish(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [time]);

  const finish = (won: boolean) => {
    if (done) return;
    setDone(true);
    const perfect = won && mistakes === 0;
    const xp = solvedCount.current * 110 + (won ? time * 6 : 0) + bestCombo * 25 + (perfect ? 350 : 0);
    setScore(xp);
    if (won) { bigWin(); sfx.win(); } else sfx.lose();
    onFinish({ brandId: brand.id, xp, perfect, combo: bestCombo });
  };

  const tap = (it: Item) => {
    if (done || lock.current || solved.includes(it.idx)) return;
    haptic(8);
    if (!sel) { setSel(it); sfx.select(); return; }
    if (sel.key === it.key) { setSel(null); sfx.tap(); return; }
    if (sel.side === it.side) { setSel(it); sfx.select(); return; }

    if (sel.idx === it.idx) {
      const nc = combo + 1;
      setCombo(nc);
      setBestCombo((b) => Math.max(b, nc));
      setSolved((s) => [...s, it.idx]);
      setSel(null);
      sfx.correct();
      if (nc >= 2) sfx.combo(nc);
      haptic([10, 40, 12]);
      burst(0.5, 0.5);
      show(['¡Correcto! 🎉', '¡Muy bien! 💪', '¡Eso es! ⭐', '¡Perfecto! 🔥'][nc % 4], 'ok');
      if (solved.length + 1 === brand.pairs.length) setTimeout(() => finish(true), 550);
    } else {
      lock.current = true;
      setErr(it.key);
      setCombo(0);
      setMistakes((m) => m + 1);
      sfx.wrong();
      haptic([26, 60, 26]);
      show('Esa no es. Piénsalo de nuevo 🤔', 'bad');
      setTimeout(() => { setErr(null); setSel(null); lock.current = false; }, 650);
    }
  };

  const total = brand.pairs.length;

  if (done) {
    const won = solved.length === total;
    return (
      <Screen k="res">
        <TopBar title="Resultado" onBack={onExit} />
        <motion.div className="card center stack" initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 240, damping: 18 }}>
          <div style={{ fontSize: 62 }}>{won ? (mistakes === 0 ? '🏆' : '🎉') : '⏰'}</div>
          <h1 style={{ fontSize: 25 }}>
            {won ? (mistakes === 0 ? '¡PERFECTO!' : '¡LO LOGRASTE!') : '¡SE ACABÓ EL TIEMPO!'}
          </h1>
          <div className="hint">{brand.name} · {SPECIES_LABEL[brand.species]}</div>
          <div style={{ fontSize: 42, fontWeight: 900, color: 'var(--gold)' }}>
            <Counter to={score} /> <span style={{ fontSize: 17 }}>XP</span>
          </div>
          <div className="row wrap" style={{ justifyContent: 'center' }}>
            <span className="pill">✅ {solved.length}/{total}</span>
            <span className="pill">🔥 racha x{bestCombo}</span>
            <span className="pill">❌ {mistakes}</span>
          </div>
        </motion.div>

        <div className="card stack" style={{ gap: 8 }}>
          <h3 style={{ fontSize: 15 }}>Repasa las duplas correctas</h3>
          {brand.pairs.map((p, i) => (
            <div key={i} className="row" style={{ gap: 8, alignItems: 'flex-start' }}>
              <div style={{ fontSize: 18 }}>{p.icon}</div>
              <div className="grow">
                <div style={{ fontSize: 12.5, fontWeight: 900 }}>{p.feature}</div>
                <div className="hint">→ {p.benefit}</div>
              </div>
            </div>
          ))}
          <hr className="sep" />
          <div className="tiny">PRESENTACIONES</div>
          <div className="row wrap" style={{ gap: 6 }}>
            {brand.presentations.map((p) => <span key={p} className="pill" style={{ fontSize: 11 }}>{p}</span>)}
          </div>
        </div>

        <Button variant="primary" onClick={onExit}>Elegir otra ficha</Button>
      </Screen>
    );
  }

  return (
    <Screen k="board">
      <TopBar
        title={brand.name}
        sub={`${solved.length}/${total} · ${SPECIES_LABEL[brand.species]} · ${TIERS[brand.tier].label}`}
        onBack={onExit}
        right={<div className="pill" style={{ background: time <= 15 ? 'var(--bad)' : undefined }}>⏱ {fmtTime(time)}</div>}
      />
      <Bar value={solved.length} max={total} thin />
      <BrandHero brand={brand} compact />
      <div className="hint center">Toca un <b>ingrediente</b> y luego su <b>beneficio</b>.</div>

      <div className="match-grid">
        <div className="col-title">Ingredientes</div>
        <div className="col-title">Beneficios</div>
        <div className="stack" style={{ gap: 7 }}>
          <AnimatePresence>
            {left.map((it) => (
              <Tile key={it.key} it={it} sel={sel?.key === it.key} ok={solved.includes(it.idx)} err={err === it.key} onTap={() => tap(it)} />
            ))}
          </AnimatePresence>
        </div>
        <div className="stack" style={{ gap: 7 }}>
          <AnimatePresence>
            {right.map((it) => (
              <Tile key={it.key} it={it} sel={sel?.key === it.key} ok={solved.includes(it.idx)} err={err === it.key} onTap={() => tap(it)} />
            ))}
          </AnimatePresence>
        </div>
      </div>

      <ComboFx combo={combo} />
      {toast}
    </Screen>
  );
}

function Tile({ it, sel, ok, err, onTap }: { it: Item; sel: boolean; ok: boolean; err: boolean; onTap: () => void }) {
  return (
    <motion.button
      layout
      className={`tile ${sel ? 'sel' : ''} ${ok ? 'ok' : ''} ${err ? 'err' : ''}`}
      initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 26 }}
      onClick={onTap} disabled={ok}
    >
      <span className="emo">{ok ? '✅' : it.icon}</span>
      <span>{it.text}</span>
    </motion.button>
  );
}
