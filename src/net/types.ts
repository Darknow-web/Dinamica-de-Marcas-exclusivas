export interface Player {
  uid: string;
  name: string;
  avatar: string;
  tienda: string;
  teamId: string | null;
  online: boolean;
  lastSeen: number;
  xp: number;
}

export interface Team {
  id: string;
  name: string;
  color: string;
  emoji: string;
  /** ids de fichas de brands.ts asignadas al equipo */
  cards: string[];
  /** puntos de la exposición */
  expoScore: number;
  /** puntos de la ronda de velocidad */
  speedScore: number;
  /** propuestas de nombre: uid -> texto */
  proposals: Record<string, string>;
  /** votos: uid del votante -> uid del proponente */
  votes: Record<string, string>;
  nameLocked: boolean;
}

export type Phase = 'lobby' | 'naming' | 'teams' | 'speed' | 'podium';

export interface RoomState {
  code: string;
  hostUid: string;
  phase: Phase;
  players: Record<string, Player>;
  teams: Record<string, Team>;
  speed: SpeedState | null;
  createdAt: number;
}

export interface SpeedState {
  round: number;
  questionId: string;
  /** teamId -> uid del representante sorteado */
  reps: Record<string, string>;
  /** uid -> respuesta */
  answers: Record<string, { option: string; at: number }>;
  openedAt: number;
  closed: boolean;
}

export interface RoomAPI {
  readonly live: boolean;
  create(host: Omit<Player, 'teamId' | 'online' | 'lastSeen' | 'xp'>): Promise<string>;
  join(code: string, me: Omit<Player, 'teamId' | 'online' | 'lastSeen' | 'xp'>): Promise<boolean>;
  subscribe(code: string, cb: (s: RoomState | null) => void): () => void;
  update(code: string, patch: Partial<RoomState>): Promise<void>;
  setTeams(code: string, teams: Record<string, Team>): Promise<void>;
  setPlayerTeam(code: string, uid: string, teamId: string | null): Promise<void>;
  proposeName(code: string, teamId: string, uid: string, name: string): Promise<void>;
  voteName(code: string, teamId: string, voterUid: string, targetUid: string): Promise<void>;
  lockName(code: string, teamId: string, name: string): Promise<void>;
  setPhase(code: string, phase: Phase): Promise<void>;
  addScore(code: string, teamId: string, field: 'expoScore' | 'speedScore', delta: number): Promise<void>;
  openSpeed(code: string, state: SpeedState): Promise<void>;
  answerSpeed(code: string, uid: string, option: string): Promise<void>;
  closeSpeed(code: string): Promise<void>;
  leave(code: string, uid: string): Promise<void>;
}
