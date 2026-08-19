import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { buildSpeedQuestions } from '../data/quiz';
import type { Question } from '../data/quiz';
import { useRoom, myUid } from '../net/useRoom';
import { teamTotal } from '../game/teams';
import Podium from '../components/Podium';
import { Bar, Button, Screen, TopBar } from '../components/UI';
import { burst } from '../components/fx';
import { sfx, haptic } from '../game/audio';
import { shuffle } from '../game/utils';

const ROUND_MS = 12000;

export default function SpeedRound({ code, onExit, onFinish }: {
  code: string; onExit: () => void; onFinish: (r: { teamXp: number; won: boolean; wasRep: boolean }) => void;
}) {
  const { state, me, isHost, room } = useRoom(code);
  const questions = useMemo(() => buildSpeedQuestions(12), []);
  const [round, setRound] = useState(0);
  const [left, setLeft] = useState(ROUND_MS / 1000);
  const [over, setOver] = useState(false);
  const [wasRep, setWasRep] = useState(false);
  const [scored, setScored] = useState<Record<number, boolean>>({});

  const teams = Object.values(state?.teams ?? {});
  const speed = state?.speed ?? null;
  const q: Question | undefined = questions[round];
  const myTeam = me?.teamId ? state?.teams[me.teamId] : null;
  const iAmRep = Boolean(speed && me && speed.reps[me.teamId ?? ''] === myUid);

  /* Sorteo de representantes y apertura de la pregunta (lo hace el facilitador) */
  const openRound = async (n: number) => {
    if (!state || !q) return;
    const reps: Record<string, string> = {};
    teams.forEach((t) => {
      const members = Object.values(state.players).filter((p) => p.teamId === t.id && p.online);
      if (!members.length) return;
      // rota: usa el número de ronda para no repetir al mismo hasta agotar el equipo
      const orderKey = shuffle(members.map((m) => m.uid));
      reps[t.id] = orderKey[n % orderKey.length];
    });
    await room.openSpeed(code, {
      round: n, questionId: questions[n].id, reps, answers: {}, openedAt: Date.now(), closed: false,
    });
    setLeft(ROUND_MS / 1000);
    sfx.levelUp();
  };

  useEffect(() => {
    if (isHost && !speed && !over) void openRound(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHost, speed, over]);

  useEffect(() => { if (iAmRep) setWasRep(true); }, [iAmRep]);

  /* Cronómetro de la ronda */
  useEffect(() => {
    if (!speed || speed.closed || over) return;
    const t = setInterval(() => {
      setLeft((s) => {
        if (s <= 1) { clearInterval(t); return 0; }
        if (s <= 3) sfx.tick();
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [speed?.round, speed?.closed, over]);

  /* Cierre y puntaje */
  useEffect(() => {
    if (!isHost || !speed || speed.closed || !q) return;
    const everyone = Object.keys(speed.reps).length;
    const answered = Object.keys(speed.answers).length;
    if (left === 0 || (everyone > 0 && answered >= everyone)) {
      void (async () => {
        await room.closeSpeed(code);
        if (scored[speed.round]) return;
        setScored((s) => ({ ...s, [speed.round]: true }));
        // ordena a los que acertaron por rapidez
        const hits = Object.entries(speed.answers)
          .filter(([, a]) => a.option === q.answer)
          .sort((a, b) => a[1].at - b[1].at);
        for (let i = 0; i < hits.length; i++) {
          const [uid] = hits[i];
          const teamId = state?.players[uid]?.teamId;
          if (!teamId) continue;
          const pts = i === 0 ? 150 : Math.max(60, 120 - i * 25);
          await room.addScore(code, teamId, 'speedScore', pts);
        }
      })();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, speed?.answers, speed?.closed, isHost]);

  const answer = async (opt: string) => {
    if (!speed || speed.closed || !iAmRep || speed.answers[myUid]) return;
    haptic([12, 30, 12]);
    await room.answerSpeed(code, myUid, opt);
    if (opt === q?.answer) { sfx.correct(); burst(0.5, 0.5); } else sfx.wrong();
  };

  const next = async () => {
    if (round + 1 >= questions.length) {
      setOver(true);
      const mine = myTeam ? teamTotal(myTeam) : 0;
      const best = Math.max(...teams.map(teamTotal), 0);
      onFinish({ teamXp: mine, won: mine > 0 && mine === best, wasRep });
      return;
    }
    const n = round + 1;
    setRound(n);
    await openRound(n);
  };

  if (!state) return <Screen k="sr-load"><TopBar title="Ronda de velocidad" onBack={onExit} /><div className="card center hint">Conectando…</div></Screen>;

  if (over) {
    const rows = [...teams].sort((a, b) => teamTotal(b) - teamTotal(a))
      .map((t) => ({ id: t.id, name: t.name, emoji: t.emoji, color: t.color, score: teamTotal(t), sub: `${t.speedScore} en velocidad` }));
    return (
      <Screen k="sr-podium">
        <TopBar title="Podio de velocidad" onBack={onExit} />
        <Podium rows={rows} title="⚡ ¡Resultados!" />
        <Button variant="primary" onClick={onExit}>Volver</Button>
      </Screen>
    );
  }

  if (!q) return null;
  const answered = speed ? Object.keys(speed.answers).length : 0;
  const totalReps = speed ? Object.keys(speed.reps).length : 0;
  const repName = (teamId: string) => {
    const uid = speed?.reps[teamId];
    return uid ? state.players[uid]?.name ?? '—' : '—';
  };

  return (
    <Screen k={`sr-${round}`}>
      <TopBar title="Ronda de velocidad" sub={`Pregunta ${round + 1} de ${questions.length}`} onBack={onExit}
        right={<div className="pill" style={{ background: left <= 3 ? 'var(--bad)' : undefined }}>⏱ {left}s</div>} />
      <Bar value={round} max={questions.length} thin />

      {/* Marcador en vivo */}
      <div className="row wrap" style={{ gap: 6 }}>
        {[...teams].sort((a, b) => teamTotal(b) - teamTotal(a)).map((t) => (
          <motion.span key={t.id} layout className="pill" style={{ background: t.color, color: '#fff', border: 0 }}>
            {t.emoji} {t.name} · {teamTotal(t)}
          </motion.span>
        ))}
      </div>

      <motion.div key={round} className="card stack" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        {q.image && <img className="prod-shot" src={q.image} alt="" />}
        <h3 style={{ fontSize: 18, textAlign: 'center', lineHeight: 1.35 }}>{q.prompt}</h3>
      </motion.div>

      <AnimatePresence mode="wait">
        {iAmRep && !speed?.closed && !speed?.answers[myUid] ? (
          <motion.div key="me" className="stack" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <div className="center" style={{ fontWeight: 900, color: 'var(--gold)' }}>¡Te toca responder! 🎯</div>
            {q.options.map((o) => (
              <motion.button key={o} className="opt" whileTap={{ scale: 0.97 }} onClick={() => answer(o)}>{o}</motion.button>
            ))}
          </motion.div>
        ) : (
          <motion.div key="wait" className="card center stack" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div style={{ fontSize: 38 }}>👀</div>
            <div className="stack" style={{ gap: 6, width: '100%' }}>
              {teams.map((t) => {
                const uid = speed?.reps[t.id];
                const done = uid ? Boolean(speed?.answers[uid]) : false;
                return (
                  <div key={t.id} className="row-between" style={{ fontSize: 13, fontWeight: 800 }}>
                    <span>{t.emoji} Responde <b>{repName(t.id)}</b></span>
                    <span>{done ? '✅' : '⏳'}</span>
                  </div>
                );
              })}
            </div>
            {speed?.answers[myUid] && <div className="hint">Ya respondiste. Esperando a los demás…</div>}
          </motion.div>
        )}
      </AnimatePresence>

      {speed?.closed && (
        <motion.div className="card card-tight" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          style={{ borderLeft: '5px solid var(--ok)' }}>
          <div className="tiny">RESPUESTA CORRECTA</div>
          <div style={{ fontSize: 14, fontWeight: 900 }}>{q.answer}</div>
          <div className="hint" style={{ marginTop: 4 }}>{q.why}</div>
        </motion.div>
      )}

      {isHost && (
        <Button variant="primary" disabled={!speed?.closed && answered < totalReps && left > 0} onClick={next}>
          {round + 1 >= questions.length ? '🏆 Ver podio' : '➡️ Siguiente pregunta'}
        </Button>
      )}
    </Screen>
  );
}
