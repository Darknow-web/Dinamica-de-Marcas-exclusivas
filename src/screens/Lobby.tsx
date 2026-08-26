import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { Emblem, EmblemPicker } from '../components/Emblem';
import { Button, Screen, TopBar } from '../components/UI';
import { sfx, haptic } from '../game/audio';
import { room } from '../net/room';
import { myUid } from '../net/useRoom';
import type { Player, RoomState, Team } from '../net/types';

export default function Lobby({
  state, me, isHost, onExit,
}: { state: RoomState; me: Player | null; isHost: boolean; onExit: () => void }) {
  const [qr, setQr] = useState('');
  const [editing, setEditing] = useState(false);

  const shareUrl = useMemo(() => {
    const base = window.location.href.split('#')[0].split('?')[0];
    const demo = new URLSearchParams(window.location.search).get('demo');
    return `${base}?sala=${state.code}${demo ? '&demo=1' : ''}`;
  }, [state.code]);

  useEffect(() => {
    void QRCode.toDataURL(shareUrl, { width: 520, margin: 1, color: { dark: '#060643', light: '#FFFFFF' } }).then(setQr);
  }, [shareUrl]);

  const teams = Object.values(state.teams);
  const myTeam = me?.teamId ? state.teams[me.teamId] : null;
  const membersOf = (id: string) => Object.values(state.players).filter((p) => p.online && p.teamId === id);
  /** El facilitador dirige, no juega: no cuenta para los equipos */
  const jugadores = Object.values(state.players).filter((p) => p.online && p.uid !== state.hostUid);
  const sinGrupo = jugadores.filter((p) => !p.teamId);

  const joinTeam = async (t: Team) => {
    haptic(12);
    sfx.select();
    await room.set(state.code, `players/${myUid}/teamId`, t.id);
  };

  const todosConGrupo = jugadores.length > 0 && jugadores.every((p) => p.teamId);

  return (
    <Screen k="lobby">
      <TopBar title="Sala de espera" sub={`${Object.values(state.players).filter((p) => p.online).length} conectados`} onBack={onExit} />

      {isHost && (
        <div className="card center stack">
          <div className="tiny">CÓDIGO DE SALA</div>
          <div className="room-code">{state.code}</div>
          {qr && <img src={qr} alt="Código QR de la sala" style={{ width: 210, borderRadius: 16, background: '#fff', padding: 8 }} />}
          <div className="grid-2" style={{ width: '100%' }}>
            <Button variant="gold" onClick={() => {
              const msg = `¡Entra al Reto Marcas Exclusivas! 🐾\nCódigo: ${state.code}\n${shareUrl}`;
              window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
              sfx.coin();
            }}>💬 Compartir</Button>
            <Button onClick={() => { void navigator.clipboard?.writeText(shareUrl); sfx.coin(); }}>🔗 Copiar link</Button>
          </div>
          <div className="hint">Proyecta este QR. En provincia manda el link o dales el código.</div>
        </div>
      )}

      <div className="card card-tight hint">
        {isHost
          ? 'Tú diriges: no entras a ningún equipo. Acá ves cómo se van armando. 👀'
          : myTeam
            ? 'Ya estás en un equipo. Puedes cambiarte tocando otra tarjeta.'
            : 'Toca la tarjeta del equipo al que quieres entrar. 👇'}
      </div>

      <div className="stack" style={{ gap: 10 }}>
        {teams.map((t, i) => {
          const members = membersOf(t.id);
          const mine = myTeam?.id === t.id;
          return (
            <motion.button
              key={t.id}
              className={`team-card ${mine ? 'mine' : ''}`}
              style={{ ['--team' as string]: t.emblem.color }}
              initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => joinTeam(t)}
            >
              <Emblem emblem={t.emblem} size={46} />
              <div className="grow">
                <div style={{ fontFamily: 'Baloo 2', fontWeight: 800, fontSize: 16 }}>{t.name}</div>
                <div className="hint">
                  {members.length
                    ? members.map((p) => `${p.avatar} ${p.name}`).join(' · ')
                    : 'Todavía nadie'}
                </div>
              </div>
              <div style={{ fontSize: 20, color: mine ? 'var(--ok)' : 'var(--ink-faint)' }}>{mine ? '✓' : '＋'}</div>
            </motion.button>
          );
        })}
      </div>

      {sinGrupo.length > 0 && (
        <div className="card card-tight stack" style={{ gap: 7 }}>
          <div className="tiny">TODAVÍA SIN EQUIPO</div>
          <div className="row wrap" style={{ gap: 6 }}>
            {sinGrupo.map((p) => (
              <span key={p.uid} className="player-dot"><span className="on" />{p.avatar} {p.name}</span>
            ))}
          </div>
        </div>
      )}

      {myTeam && (
        <div className="card stack">
          <div className="row-between">
            <h3 style={{ fontSize: 16 }}>Personaliza tu equipo</h3>
            <button className="tiny" style={{ background: 'none', textDecoration: 'underline' }}
              onClick={() => { setEditing(!editing); sfx.tap(); }}>
              {editing ? 'listo' : 'editar'}
            </button>
          </div>

          <div className="row" style={{ gap: 12 }}>
            <Emblem emblem={myTeam.emblem} size={52} />
            <input className="field grow" value={myTeam.name} maxLength={22}
              aria-label="Nombre del equipo"
              onChange={(e) => void room.set(state.code, `teams/${myTeam.id}/name`, e.target.value)} />
          </div>

          <AnimatePresence>
            {editing && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
                <EmblemPicker
                  emblem={myTeam.emblem}
                  onChange={(e) => void room.set(state.code, `teams/${myTeam.id}/emblem`, e)}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {isHost ? (
        <>
          <Button variant="primary" disabled={!todosConGrupo}
            onClick={async () => { await room.set(state.code, 'phase', 'vote1'); sfx.win(); }}>
            {jugadores.length === 0
              ? 'Esperando a que entren'
              : todosConGrupo ? '▶ Empezar el Reto 1' : 'Falta que todos elijan equipo'}
          </Button>
          <div className="tiny center">Los tres retos suman a un solo marcador.</div>
        </>
      ) : (
        <div className="card center hint">Cuando estén todos, tu facilitador arranca el Reto 1. 🎬</div>
      )}
    </Screen>
  );
}
