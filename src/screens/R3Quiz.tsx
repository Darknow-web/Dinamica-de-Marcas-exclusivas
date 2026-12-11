import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';
import { brandById } from '../data/brands';
import { LEVELS, buildQuizSets } from '../data/quiz';
import type { Level } from '../data/quiz';
import { Emblem } from '../components/Emblem';
import LiveScores from '../components/LiveScores';
import { Bar, BrandHero, Button, Screen, TopBar } from '../components/UI';
import { burst, bigWin } from '../components/fx';
import { sfx, haptic } from '../game/audio';
import { quizHits, scoreQuiz } from '../game/scoring';
import { playingTeams } from '../game/teams';
import { room } from '../net/room';
import { myUid } from '../net/useRoom';
import type { QuizState, RoomState, Team } from '../net/types';

export default function R3Quiz({ state, onExit }: { state: RoomState; onExit: () => void }) {
  const isHost = state.hostUid === myUid;
  const me = state.players[myUid];
  const myTeam = me?.teamId ? state.teams[me.teamId] : null;

  const jugando = playingTeams(state).map((t) => t.id);
  const base = state.order?.length ? state.order : Object.keys(state.teams);
  const order = base.filter((id) => jugando.includes(id));
  const currentId = order[state.turn] ?? order[0];
  const current: Team | undefined = state.teams[currentId];
  const esMiTurno = myTeam?.id === currentId;
  const soyLider = esMiTurno && myTeam?.leaders?.r3 === myUid;

  // el facilitador reparte las preguntas al abrir el reto
  useEffect(() => {
    if (!isHost) return;
    const faltan = Object.values(state.teams).some((t) => !t.quiz);
    if (!faltan) return;
    const sets = buildQuizSets(Object.keys(state.teams).length, state.code);
    void (async () => {
      for (const [tid, questions] of Object.entries(sets)) {
        if (state.teams[tid] && !state.teams[tid].quiz) {
          await room.set(state.code, `teams/${tid}/quiz`, {
            questions, idx: 0, answers: {}, openedAt: Date.now(), shownAt: Date.now(), finishedAt: null,
          });
        }
      }
    })();
  }, [isHost, state.code, state.teams]);

  const terminados = order.filter((id) => state.teams[id]?.quiz?.finishedAt).length;
  const todosListos = terminados >= order.length;

  return (
    <Screen k="r3">
      <TopBar title="Reto 3 · Preguntas rápidas" sub={`Turno ${Math.min(state.turn + 1, order.length)} de ${order.length}`} onBack={onExit} />

      {current && (
        <div className="turn-banner" style={{ background: current.emblem.color }}>
          <Emblem emblem={current.emblem} size={38} />
          <div className="grow">
            <div style={{ fontSize: 11, fontWeight: 800, opacity: 0.9 }}>TURNO DE</div>
            <div style={{ fontFamily: 'Baloo 2', fontWeight: 800, fontSize: 19 }}>{current.name}</div>
          </div>
        </div>
      )}

      {isHost && <HostPanel state={state} order={order} current={current} todosListos={todosListos} />}

      {esMiTurno && current?.quiz && !current.quiz.finishedAt && (
        <TurnBoard state={state} team={current} soyLider={Boolean(soyLider)} />
      )}

      {!esMiTurno && !isHost && (
        <div className="card center stack">
          <div style={{ fontSize: 42 }}>👀</div>
          <div className="hint">
            Está jugando <b>{current?.name}</b>. Prepárense: cuando les toque, marca
            {' '}{myTeam ? state.players[myTeam.leaders?.r3 ?? '']?.name ?? 'su líder' : 'su líder'}.
          </div>
        </div>
      )}

      {esMiTurno && current?.quiz?.finishedAt && (
        <TurnResult team={current} />
      )}

      <LiveScores state={state} reto="r3" />
    </Screen>
  );
}

/* ─────────── Panel del facilitador: orden de turnos y avance ─────────── */
function HostPanel({ state, order, current, todosListos }: {
  state: RoomState; order: string[]; current?: Team; todosListos: boolean;
}) {
  const enJuego = current?.quiz && !current.quiz.finishedAt;
  const q = current?.quiz ? current.quiz.questions[current.quiz.idx] : null;
  const answered = current?.quiz?.answers?.[current.quiz.idx];

  useEffect(() => {
    if (answered && q) {
      if (answered.option === q.answer) {
        sfx.correct();
        burst(0.5, 0.5);
      } else {
        sfx.wrong();
      }
    }
  }, [answered, q]);

  const mover = async (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= order.length) return;
    const next = [...order];
    [next[i], next[j]] = [next[j], next[i]];
    await room.set(state.code, 'order', next);
    sfx.tap();
  };

  return (
    <>
      {state.turn === 0 && !current?.quiz?.answers?.[0] && (
        <div className="card stack" style={{ gap: 9 }}>
          <div className="tiny">ORDEN DE LOS TURNOS — TÚ DECIDES</div>
          {order.map((id, i) => {
            const t = state.teams[id];
            if (!t) return null;
            return (
              <div key={id} className="row" style={{ gap: 9 }}>
                <span className="pill" style={{ minWidth: 34, justifyContent: 'center' }}>{i + 1}</span>
                <Emblem emblem={t.emblem} size={26} />
                <span className="grow" style={{ fontSize: 13.5, fontWeight: 900 }}>{t.name}</span>
                <button className="icon-btn" aria-label="Subir" disabled={i === 0}
                  style={{ width: 36, height: 36, minWidth: 36 }} onClick={() => mover(i, -1)}>↑</button>
                <button className="icon-btn" aria-label="Bajar" disabled={i === order.length - 1}
                  style={{ width: 36, height: 36, minWidth: 36 }} onClick={() => mover(i, 1)}>↓</button>
              </div>
            );
          })}
        </div>
      )}

      {/* Pregunta en grande, para proyectar */}
      {enJuego && q && (
        <div className="card stack" style={{ gap: 12 }}>
          <div className="row-between">
            <span className="pill pill-solid" style={{ background: LEVELS[q.level as Level].color }}>
              {LEVELS[q.level as Level].emoji} {LEVELS[q.level as Level].label}
            </span>
            <span className="tiny">Pregunta {current!.quiz!.idx + 1} de {current!.quiz!.questions.length}</span>
          </div>
          <Cuenta quiz={current!.quiz!} seconds={LEVELS[q.level as Level].seconds} />
          {q.image && <img className="prod-shot" src={q.image} alt="" />}
          {q.brandId && !q.image && <BrandHero brand={brandById(q.brandId)} compact />}
          <div className="big-q">{q.prompt}</div>
          <div className="stack" style={{ gap: 8 }}>
            {q.options.map((o) => {
              const esCorrecta = o === q.answer;
              const cls = answered ? (esCorrecta ? 'opt ok' : o === answered.option ? 'opt bad' : 'opt dim') : 'opt';
              return (
                <div key={o} className={cls} style={{ fontSize: 15 }}>{o}</div>
              );
            })}
          </div>
          {answered && (
            <motion.div className="card-quote" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              {answered.option === q.answer ? '¡Correcto! ' : ''}{q.why}
            </motion.div>
          )}
          <div className="tiny center">Proyecta esta pantalla. El líder marca desde su celular.</div>
        </div>
      )}

      {current?.quiz?.finishedAt && (
        <Button variant="primary" onClick={async () => {
          if (todosListos) { await room.set(state.code, 'phase', 'podium'); sfx.win(); }
          else { await room.set(state.code, 'turn', state.turn + 1); sfx.levelUp(); }
        }}>
          {todosListos ? '🏆 Ver el podio final' : '▶ Turno del siguiente grupo'}
        </Button>
      )}
    </>
  );
}

/** Cronómetro para proyectar: el mismo que ve el líder en su celular */
function Cuenta({ quiz, seconds }: { quiz: QuizState; seconds: number }) {
  const [left, setLeft] = useState(() => restante(quiz, seconds));
  useEffect(() => {
    setLeft(restante(quiz, seconds));
    const t = setInterval(() => setLeft(restante(quiz, seconds)), 500);
    return () => clearInterval(t);
  }, [quiz.shownAt, quiz.idx, seconds]);
  const urgente = left <= 3;
  return (
    <div className="stack" style={{ gap: 6 }}>
      <div className="row-between">
        <span className="tiny">TIEMPO</span>
        <span className="pill" style={{ fontSize: 18, background: urgente ? 'var(--bad)' : undefined, color: urgente ? '#fff' : undefined }}>
          ⏱ {left}s
        </span>
      </div>
      <div className={`bar thin ${left / seconds > 0.4 ? 'ok' : 'bad'}`}>
        <i style={{ width: `${(left / seconds) * 100}%`, transition: 'width .5s linear' }} />
      </div>
    </div>
  );
}

/** Segundos que quedan, calculados desde la sala para que todos vean lo mismo */
function restante(quiz: QuizState, seconds: number) {
  if (!quiz.shownAt) return seconds;
  return Math.max(0, seconds - Math.floor((Date.now() - quiz.shownAt) / 1000));
}

/* ─────────── Tablero del grupo en turno ─────────── */
function TurnBoard({ state, team, soyLider }: { state: RoomState; team: Team; soyLider: boolean }) {
  const quiz = team.quiz!;
  const q = quiz.questions[quiz.idx];
  const info = q ? LEVELS[q.level as Level] : null;
  const [left, setLeft] = useState(info?.seconds ?? 20);
  const [picked, setPicked] = useState<string | null>(null);

  const answered = quiz.answers?.[quiz.idx];

  useEffect(() => { setPicked(null); setLeft(restante(quiz, info?.seconds ?? 20)); }, [quiz.idx, info?.seconds]);

  useEffect(() => {
    if (answered && !soyLider && q) {
      if (answered.option === q.answer) {
        sfx.correct();
        burst(0.5, 0.5);
      } else {
        sfx.wrong();
      }
    }
  }, [answered, soyLider, q]);

  useEffect(() => {
    if (!q || answered) return;
    const t = setInterval(() => {
      setLeft((prev) => {
        const s = restante(quiz, info?.seconds ?? 20);
        if (s <= 0) { clearInterval(t); return 0; }
        if (s <= 3 && s < prev) sfx.tick();
        return s;
      });
    }, 500);
    return () => clearInterval(t);
  }, [quiz.idx, quiz.shownAt, Boolean(answered), q]);

  const responder = async (option: string) => {
    if (!soyLider || answered || !q || !info) return;
    haptic([10, 40, 12]);
    setPicked(option);
    const ms = Math.min(info.seconds, info.seconds - left) * 1000;
    if (option === q.answer) { sfx.correct(); burst(0.5, 0.5); } else sfx.wrong();
    await room.set(state.code, `teams/${team.id}/quiz/answers/${quiz.idx}`, { option, ms });

    setTimeout(() => void avanzar(), 1600);
  };

  const avanzar = async () => {
    const next = quiz.idx + 1;
    if (next >= quiz.questions.length) {
      const done = { ...quiz, finishedAt: Date.now() };
      await room.set(state.code, `teams/${team.id}/quiz/finishedAt`, Date.now());
      await room.set(state.code, `teams/${team.id}/scores/r3`, scoreQuiz(done));
      bigWin(); sfx.win();
    } else {
      await room.merge(state.code, `teams/${team.id}/quiz`, { idx: next, shownAt: Date.now() });
    }
  };

  // si se acaba el tiempo sin respuesta, el líder pasa a la siguiente
  useEffect(() => {
    if (left === 0 && soyLider && !answered) {
      void room.set(state.code, `teams/${team.id}/quiz/answers/${quiz.idx}`, { option: '', ms: (info?.seconds ?? 20) * 1000 });
      setTimeout(() => void avanzar(), 1400);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left]);

  if (!q || !info) return null;
  const shown = picked ?? answered?.option ?? null;

  return (
    <div className="stack" style={{ gap: 12 }}>
      <div className="row-between">
        <span className="pill pill-solid" style={{ background: info.color }}>{info.emoji} {info.label}</span>
        <span className="pill" style={{ background: left <= 3 ? 'var(--bad)' : undefined, color: left <= 3 ? '#fff' : undefined }}>
          ⏱ {left}s
        </span>
      </div>
      <Bar value={quiz.idx} max={quiz.questions.length} thin />
      <div className={`bar thin ${left / info.seconds > 0.4 ? 'ok' : 'bad'}`}>
        <i style={{ width: `${(left / info.seconds) * 100}%`, transition: 'width 1s linear' }} />
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={quiz.idx} className="card stack"
          initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }}>
          {q.image && <img className="prod-shot" src={q.image} alt="" />}
          {q.brandId && !q.image && <BrandHero brand={brandById(q.brandId)} compact />}
          <h3 style={{ fontSize: 17.5, textAlign: 'center', lineHeight: 1.35 }}>{q.prompt}</h3>

          {!soyLider && (
            <div className="readonly-note">
              👀 Marca {state.players[team.leaders?.r3 ?? '']?.name ?? 'tu líder'} — grítenle la respuesta
            </div>
          )}

          <div className="stack" style={{ gap: 9 }}>
            {q.options.map((o) => {
              const esCorrecta = o === q.answer;
              const cls = shown ? (esCorrecta ? 'opt ok' : o === shown ? 'opt bad' : 'opt dim') : 'opt';
              return (
                <motion.button key={o} className={cls} whileTap={{ scale: 0.98 }}
                  disabled={!soyLider || Boolean(shown)} onClick={() => responder(o)}>
                  {o}
                </motion.button>
              );
            })}
          </div>

          {shown && (
            <motion.div className="card-quote" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              {shown === q.answer ? '¡Correcto! ' : ''}{q.why}
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ─────────── Resultado del turno ─────────── */
function TurnResult({ team }: { team: Team }) {
  const quiz = team.quiz!;
  return (
    <motion.div className="card center stack" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
      <Emblem emblem={team.emblem} size={64} />
      <h1 style={{ fontSize: 22 }}>¡Turno terminado!</h1>
      <div style={{ fontSize: 42, fontWeight: 900, color: 'var(--red)', fontFamily: 'Baloo 2' }}>
        {team.scores?.r3 ?? 0} <span style={{ fontSize: 15 }}>pts</span>
      </div>
      <span className="pill">✅ {quizHits(quiz)}/{quiz.questions.length} correctas</span>
      <div className="hint">Ahora le toca al siguiente grupo.</div>
    </motion.div>
  );
}
