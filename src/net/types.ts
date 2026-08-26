import type { Question } from '../data/quiz';
import type { Species } from '../data/brands';
import type { Tier } from '../data/tiers';

export type Reto = 'r1' | 'r2' | 'r3';
export const RETOS: Reto[] = ['r1', 'r2', 'r3'];

export type Phase =
  | 'lobby'      // eligiendo grupo
  | 'identity'   // nombre y escudo del equipo
  | 'vote1' | 'r1'
  | 'vote2' | 'r2'
  | 'vote3' | 'r3'
  | 'podium';

export interface Emblem {
  shape: 'shield' | 'circle' | 'diamond' | 'star';
  color: string;
  icon: string;
}

export interface Player {
  uid: string;
  name: string;
  avatar: string;
  teamId: string | null;
  online: boolean;
  lastSeen: number;
}

/** Reto 1 — relacionar ingredientes con beneficios */
export interface MatchState {
  brandId: string;
  /** índices de duplas ya resueltas */
  solved: number[];
  mistakes: number;
  startedAt: number;
  finishedAt: number | null;
}

/** Reto 2 — pirámide */
export interface PyramidState {
  species: Species;
  /** nivel → ids de fichas colocadas */
  placed: Partial<Record<Tier, string[]>>;
  mistakes: number;
  startedAt: number;
  finishedAt: number | null;
}

/** Reto 3 — preguntas rápidas */
export interface QuizState {
  questions: Question[];
  /** índice de la pregunta actual */
  idx: number;
  /** por pregunta: qué marcó y en qué milisegundo */
  answers: Record<number, { option: string; ms: number }>;
  openedAt: number;
  /** cuándo se mostró la pregunta actual: el cronómetro sale de acá, igual
   *  en la pantalla proyectada y en el celular del líder */
  shownAt: number;
  finishedAt: number | null;
}

export interface Team {
  id: string;
  name: string;
  emblem: Emblem;
  /** uid del líder de cada reto */
  leaders: Partial<Record<Reto, string>>;
  /** votos por reto: uid del votante → uid del candidato */
  votes: Partial<Record<Reto, Record<string, string>>>;
  /** puntaje normalizado (0-1000) de cada reto */
  scores: Partial<Record<Reto, number>>;
  match: MatchState | null;
  pyramid: PyramidState | null;
  quiz: QuizState | null;
}

export interface RoomState {
  code: string;
  hostUid: string;
  phase: Phase;
  nGroups: number;
  /** orden de turnos del reto 3, definido por el facilitador */
  order: string[];
  /** índice dentro de `order` del grupo que está jugando el reto 3 */
  turn: number;
  players: Record<string, Player>;
  teams: Record<string, Team>;
  createdAt: number;
}

export type PlayerSeed = Pick<Player, 'uid' | 'name' | 'avatar'>;

export interface RoomAPI {
  readonly live: boolean;
  create(host: PlayerSeed, nGroups: number): Promise<string>;
  join(code: string, me: PlayerSeed): Promise<boolean>;
  subscribe(code: string, cb: (s: RoomState | null) => void): () => void;
  /** Escribe un valor en `rooms/{code}/{path}` */
  set(code: string, path: string, value: unknown): Promise<void>;
  /** Mezcla campos en `rooms/{code}/{path}` */
  merge(code: string, path: string, patch: Record<string, unknown>): Promise<void>;
  /** Actualización atómica: solo el primero en llegar escribe */
  transact(code: string, path: string, fn: (cur: unknown) => unknown): Promise<void>;
  leave(code: string, uid: string): Promise<void>;
}
