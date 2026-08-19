import { BRANDS } from '../data/brands';
import { TIER_ORDER } from '../data/tiers';
import type { Team } from '../net/types';
import { shuffle } from './utils';

export const TEAM_STYLES = [
  { color: '#E21600', emoji: '🔴', fallback: 'Equipo Rojo' },
  { color: '#00C4E8', emoji: '🔵', fallback: 'Equipo Cyan' },
  { color: '#FFC107', emoji: '🟡', fallback: 'Equipo Amarillo' },
  { color: '#C42BB5', emoji: '🟣', fallback: 'Equipo Magenta' },
  { color: '#2ED47A', emoji: '🟢', fallback: 'Equipo Verde' },
  { color: '#3B82F6', emoji: '🔷', fallback: 'Equipo Azul' },
];

/**
 * Reparte las 14 fichas entre N equipos de forma equitativa.
 * Se ordena alternando especie y nivel antes del reparto redondo, para que
 * ningún equipo se quede solo con las fáciles ni solo con un portafolio.
 */
export function dealCards(nTeams: number): string[][] {
  const perro = TIER_ORDER.flatMap((t) => shuffle(BRANDS.filter((b) => b.tier === t && b.species === 'perro').map((b) => b.id)));
  const gato = TIER_ORDER.flatMap((t) => shuffle(BRANDS.filter((b) => b.tier === t && b.species === 'gato').map((b) => b.id)));

  // intercala perro/gato para que el reparto redondo quede balanceado
  const ordered: string[] = [];
  for (let i = 0; i < Math.max(perro.length, gato.length); i++) {
    if (perro[i]) ordered.push(perro[i]);
    if (gato[i]) ordered.push(gato[i]);
  }

  const out: string[][] = Array.from({ length: nTeams }, () => []);
  ordered.forEach((id, i) => {
    // serpiente: 0,1,2,2,1,0,... para que el reparto sea parejo
    const cycle = Math.floor(i / nTeams);
    const pos = i % nTeams;
    const idx = cycle % 2 === 0 ? pos : nTeams - 1 - pos;
    out[idx].push(id);
  });
  return out;
}

/** Reparte a los jugadores en equipos balanceados */
export function dealPlayers(uids: string[], nTeams: number): string[][] {
  const mixed = shuffle(uids);
  const out: string[][] = Array.from({ length: nTeams }, () => []);
  mixed.forEach((uid, i) => out[i % nTeams].push(uid));
  return out;
}

export function makeTeams(nTeams: number): Record<string, Team> {
  const cards = dealCards(nTeams);
  const teams: Record<string, Team> = {};
  for (let i = 0; i < nTeams; i++) {
    const st = TEAM_STYLES[i % TEAM_STYLES.length];
    const id = `t${i + 1}`;
    teams[id] = {
      id, name: st.fallback, color: st.color, emoji: st.emoji,
      cards: cards[i], expoScore: 0, speedScore: 0,
      proposals: {}, votes: {}, nameLocked: false,
    };
  }
  return teams;
}

/** Gana la propuesta más votada; empate → la primera propuesta */
export function winningName(team: Team): string | null {
  const entries = Object.entries(team.proposals);
  if (!entries.length) return null;
  const tally = new Map<string, number>();
  entries.forEach(([uid]) => tally.set(uid, 0));
  Object.values(team.votes).forEach((target) => {
    if (tally.has(target)) tally.set(target, (tally.get(target) ?? 0) + 1);
  });
  let bestUid = entries[0][0];
  let bestVotes = tally.get(bestUid) ?? 0;
  for (const [uid, votes] of tally) {
    if (votes > bestVotes) { bestUid = uid; bestVotes = votes; }
  }
  return team.proposals[bestUid] ?? null;
}

export const teamTotal = (t: Team) => (t.expoScore ?? 0) + (t.speedScore ?? 0);
