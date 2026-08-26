import { LEVELS } from '../data/quiz';
import type { Level } from '../data/quiz';
import type { MatchState, PyramidState, QuizState } from '../net/types';

/** Cada reto vale como máximo 1000 puntos, para que los tres pesen igual. */
export const MAX_RETO = 1000;

const clamp = (n: number) => Math.max(0, Math.min(MAX_RETO, Math.round(n)));

/**
 * Reto 1 — relacionar.
 * 600 por completar las duplas, hasta 400 de bonus por velocidad, −60 por error.
 */
export function scoreMatch(m: MatchState, totalPairs: number, limitMs = 120_000): number {
  const done = m.solved.length / totalPairs;
  const elapsed = (m.finishedAt ?? Date.now()) - m.startedAt;
  const speed = Math.max(0, 1 - elapsed / limitMs);
  return clamp(done * 600 + (done === 1 ? speed * 400 : 0) - m.mistakes * 60);
}

/**
 * Reto 2 — pirámide. Misma lógica: completar pesa más que correr.
 */
export function scorePyramid(p: PyramidState, totalBrands: number, limitMs = 120_000): number {
  const placed = Object.values(p.placed).reduce((a, list) => a + (list?.length ?? 0), 0);
  const done = placed / totalBrands;
  const elapsed = (p.finishedAt ?? Date.now()) - p.startedAt;
  const speed = Math.max(0, 1 - elapsed / limitMs);
  return clamp(done * 600 + (done === 1 ? speed * 400 : 0) - p.mistakes * 60);
}

/**
 * Reto 3 — preguntas rápidas.
 * Cada pregunta aporta según su nivel (×1, ×2, ×3) y qué tan rápido se contestó.
 * El total se normaliza a 1000 para que no dependa de cuántas preguntas haya.
 */
export function scoreQuiz(q: QuizState): number {
  let got = 0;
  let max = 0;
  q.questions.forEach((question, i) => {
    const info = LEVELS[question.level as Level];
    max += 100 * info.mult;
    const a = q.answers[i];
    if (!a || a.option !== question.answer) return;
    const speed = Math.max(0, 1 - a.ms / (info.seconds * 1000));
    got += (70 + speed * 30) * info.mult;
  });
  return max === 0 ? 0 : clamp((got / max) * MAX_RETO);
}

/** Cuántas acertó, para mostrarlo en pantalla */
export const quizHits = (q: QuizState) =>
  q.questions.filter((question, i) => q.answers[i]?.option === question.answer).length;
