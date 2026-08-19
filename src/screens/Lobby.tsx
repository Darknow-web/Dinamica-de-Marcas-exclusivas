import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { useRoom, myUid, savedCode } from '../net/useRoom';
import { isFirebaseConfigured as isLive } from '../config/firebase';
import { dealPlayers, makeTeams, winningName } from '../game/teams';
import { brandById } from '../data/brands';
import { Button, LogoPlate, Screen, TopBar } from '../components/UI';
import { sfx, haptic } from '../game/audio';
import type { Profile } from '../game/store';

export type LobbyExit = { code: string; go: 'teams' | 'speed' };

export default function Lobby({ profile, onExit, onStart }: {
  profile: Profile; onExit: () => void; onStart: (x: LobbyExit) => void;
}) {
  const [code, setCode] = useState<string | null>(savedCode() || null);
  const [typed, setTyped] = useState('');
  const { state, me, isHost, online, error, setError, create, join, room } = useRoom(code);
  const [nTeams, setNTeams] = useState(3);
  const [proposal, setProposal] = useState('');
  const [qr, setQr] = useState('');

  const shareUrl = useMemo(() => {
    if (!code) return '';
    const base = window.location.href.split('#')[0].split('?')[0];
    return `${base}?sala=${code}`;
  }, [code]);

  useEffect(() => {
    if (!shareUrl) return;
    void QRCode.toDataURL(shareUrl, { width: 460, margin: 1, color: { dark: '#060643', light: '#FFFFFF' } }).then(setQr);
  }, [shareUrl]);

  // entrar automáticamente si el link trae ?sala=XXXX
  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get('sala');
    if (p && !code) {
      void join(p, profile.name, profile.avatar, profile.tienda).then((ok) => { if (ok) setCode(p.toUpperCase()); });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ── Sin sala: crear o entrar ── */
  if (!code || !state) {
    return (
      <Screen k="lobby-0">
        <TopBar title="Sala en vivo" sub={isLive ? 'Conectada' : 'Modo local (sin servidor)'} onBack={onExit} />
        {!isLive && (
          <div className="card card-tight hint" style={{ borderLeft: '5px solid var(--gold)' }}>
            Firebase todavía no está configurado, así que la sala funciona solo en este dispositivo.
            El facilitador puede correr toda la dinámica igual desde su celular.
          </div>
        )}
        {error && <div className="card card-tight" style={{ borderLeft: '5px solid var(--bad)' }}>{error}</div>}

        <div className="card stack">
          <h3 style={{ fontSize: 17 }}>Soy el facilitador</h3>
          <div className="hint">Creo la sala y proyecto el QR para que entren todos.</div>
          <Button variant="primary" onClick={async () => {
            const c = await create(profile.name || 'Facilitador', profile.avatar, profile.tienda);
            setCode(c); sfx.win();
          }}>➕ Crear sala</Button>
        </div>

        <div className="card stack">
          <h3 style={{ fontSize: 17 }}>Tengo un código</h3>
          <input className="field" placeholder="ABCD" maxLength={4} value={typed}
            style={{ textAlign: 'center', letterSpacing: 8, fontSize: 26 }}
            onChange={(e) => { setTyped(e.target.value.toUpperCase().replace(/[^A-Z]/g, '')); setError(null); }} />
          <Button variant="gold" disabled={typed.length < 4} onClick={async () => {
            const ok = await join(typed, profile.name, profile.avatar, profile.tienda);
            if (ok) { setCode(typed); sfx.levelUp(); }
          }}>Entrar a la sala</Button>
        </div>
      </Screen>
    );
  }

  const teams = Object.values(state.teams);
  const myTeam = me?.teamId ? state.teams[me.teamId] : null;

  /* ── Fase 1: esperando gente ── */
  if (state.phase === 'lobby') {
    return (
      <Screen k="lobby-1">
        <TopBar title="Sala abierta" sub={`${online.length} conectado${online.length === 1 ? '' : 's'}`} onBack={onExit} />

        <div className="card center stack">
          <div className="tiny">CÓDIGO DE SALA</div>
          <div className="room-code">{code}</div>
          {qr && <img src={qr} alt="QR de la sala" style={{ width: 190, borderRadius: 16, background: '#fff', padding: 8 }} />}
          <div className="grid-2" style={{ width: '100%' }}>
            <Button variant="gold" onClick={() => {
              const msg = `¡Entra al Reto Marcas Exclusivas! 🐾\nCódigo: ${code}\n${shareUrl}`;
              window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
              sfx.coin();
            }}>💬 Compartir</Button>
            <Button onClick={() => { void navigator.clipboard?.writeText(shareUrl); sfx.coin(); }}>🔗 Copiar link</Button>
          </div>
          <div className="hint">En Lima escanean el QR. En provincia comparte el link o dales el código.</div>
        </div>

        <div className="card stack" style={{ gap: 9 }}>
          <h3 style={{ fontSize: 16 }}>Quiénes están adentro</h3>
          <div className="row wrap" style={{ gap: 7 }}>
            <AnimatePresence>
              {Object.values(state.players).map((p) => (
                <motion.span key={p.uid} className="player-dot" layout
                  initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0 }}>
                  <span className={p.online ? 'on' : 'off'} />
                  <span>{p.avatar} {p.name}</span>
                  {p.uid === state.hostUid && <span className="tiny">· guía</span>}
                </motion.span>
              ))}
            </AnimatePresence>
          </div>
          {online.length < 2 && <div className="hint">Esperando a que entren más colaboradores…</div>}
        </div>

        {isHost ? (
          <div className="card stack">
            <div className="tiny">¿CUÁNTOS EQUIPOS?</div>
            <div className="row wrap" style={{ gap: 8 }}>
              {[2, 3, 4, 5, 6].map((k) => (
                <button key={k} className={`chip ${nTeams === k ? 'on' : ''}`} style={{ minWidth: 46 }}
                  onClick={() => { setNTeams(k); sfx.select(); }}>{k}</button>
              ))}
            </div>
            <div className="hint">
              Las 14 fichas se reparten parejo entre los equipos, mezclando perro y gato y todos los niveles.
            </div>
            <Button variant="primary" onClick={async () => {
              const t = makeTeams(nTeams);
              const ids = Object.keys(t);
              const groups = dealPlayers(Object.values(state.players).filter((p) => p.online).map((p) => p.uid), nTeams);
              await room.setTeams(code, t);
              await Promise.all(groups.flatMap((g, i) => g.map((uid) => room.setPlayerTeam(code, uid, ids[i]))));
              await room.setPhase(code, 'naming');
              sfx.win(); haptic([12, 40, 12]);
            }}>🎲 Sortear equipos y cartillas</Button>
          </div>
        ) : (
          <div className="card center hint">Espera a que el facilitador arme los equipos… 🎲</div>
        )}
      </Screen>
    );
  }

  /* ── Fase 2: ponerle nombre al equipo ── */
  if (state.phase === 'naming') {
    return (
      <Screen k="lobby-2">
        <TopBar title="Nombre del equipo" sub="Propongan y voten entre todos" onBack={onExit} />

        {myTeam ? (
          <>
            <div className="card stack" style={{ borderLeft: `6px solid ${myTeam.color}` }}>
              <div className="row">
                <div style={{ fontSize: 30 }}>{myTeam.emoji}</div>
                <div className="grow">
                  <h3 style={{ fontSize: 18 }}>{myTeam.nameLocked ? myTeam.name : 'Tu equipo'}</h3>
                  <div className="tiny">
                    {Object.values(state.players).filter((p) => p.teamId === myTeam.id).map((p) => `${p.avatar} ${p.name}`).join(' · ')}
                  </div>
                </div>
              </div>

              {!myTeam.nameLocked && (
                <>
                  <input className="field" placeholder="Propón un nombre" maxLength={22} value={proposal}
                    onChange={(e) => setProposal(e.target.value)} />
                  <Button variant="gold" disabled={!proposal.trim()} onClick={async () => {
                    await room.proposeName(code, myTeam.id, myUid, proposal.trim());
                    setProposal(''); sfx.coin();
                  }}>➕ Proponer</Button>

                  <div className="stack" style={{ gap: 7 }}>
                    {Object.entries(myTeam.proposals).map(([uid, name]) => {
                      const votes = Object.values(myTeam.votes).filter((v) => v === uid).length;
                      const mine = myTeam.votes[myUid] === uid;
                      return (
                        <motion.button key={uid} layout className={`opt ${mine ? 'ok' : ''}`}
                          style={{ padding: '12px 14px' }}
                          onClick={async () => { await room.voteName(code, myTeam.id, myUid, uid); sfx.select(); }}>
                          <div className="row-between">
                            <span>{name}</span>
                            <span className="pill" style={{ fontSize: 11 }}>👍 {votes}</span>
                          </div>
                        </motion.button>
                      );
                    })}
                    {!Object.keys(myTeam.proposals).length && <div className="hint">Nadie ha propuesto todavía. ¡Anímate!</div>}
                  </div>
                </>
              )}
            </div>

            <div className="card stack" style={{ gap: 8 }}>
              <h3 style={{ fontSize: 15 }}>Las fichas de tu equipo</h3>
              <div className="row wrap" style={{ gap: 7 }}>
                {myTeam.cards.map((id) => {
                  const b = brandById(id);
                  return <LogoPlate key={id} logo={b.logo} name={b.name} color={b.color} ink={b.logoInk} h={22} minW={92} />;
                })}
              </div>
              <div className="hint">
                Relacionen sus ingredientes con sus beneficios, revisen las presentaciones
                y preparen su exposición.
              </div>
            </div>
          </>
        ) : (
          <div className="card center hint">No te asignaron equipo. Pídele al facilitador que vuelva a sortear.</div>
        )}

        {isHost && (
          <Button variant="primary" onClick={async () => {
            await Promise.all(teams.map(async (t) => {
              const n = winningName(t);
              await room.lockName(code, t.id, n || t.name);
            }));
            await room.setPhase(code, 'teams');
            sfx.levelUp();
          }}>✅ Cerrar nombres y empezar</Button>
        )}
      </Screen>
    );
  }

  /* ── Fase 3: elegir actividad ── */
  return (
    <Screen k="lobby-3">
      <TopBar title="Equipos listos" sub={`Sala ${code}`} onBack={onExit} />
      <div className="stack" style={{ gap: 9 }}>
        {teams.map((t, i) => (
          <motion.div key={t.id} className="card card-tight stack"
            initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }}
            style={{ borderLeft: `6px solid ${t.color}`, gap: 8 }}>
            <div className="row">
              <div style={{ fontSize: 26 }}>{t.emoji}</div>
              <div className="grow">
                <div style={{ fontSize: 16, fontWeight: 900 }}>{t.name}</div>
                <div className="tiny">
                  {Object.values(state.players).filter((p) => p.teamId === t.id).map((p) => p.name).join(', ') || 'sin integrantes'}
                </div>
              </div>
              <span className="pill">{t.cards.length} fichas</span>
            </div>
            <div className="row wrap" style={{ gap: 6 }}>
              {t.cards.map((id) => {
                const b = brandById(id);
                return <LogoPlate key={id} logo={b.logo} name={b.name} color={b.color} ink={b.logoInk} h={20} minW={84} />;
              })}
            </div>
          </motion.div>
        ))}
      </div>

      {isHost ? (
        <div className="stack">
          <Button variant="primary" onClick={() => { sfx.whoosh(); onStart({ code, go: 'teams' }); }}>
            🎤 Exposición por equipos
          </Button>
          <Button variant="gold" onClick={async () => { await room.setPhase(code, 'speed'); sfx.whoosh(); onStart({ code, go: 'speed' }); }}>
            ⚡ Ronda de velocidad
          </Button>
          <Button onClick={() => { setCode(null); onExit(); }}>Cerrar sala</Button>
        </div>
      ) : (
        <>
          <div className="card center hint">Espera la señal del facilitador… 👀</div>
          {state.phase === 'speed' && (
            <Button variant="gold" onClick={() => onStart({ code, go: 'speed' })}>⚡ Entrar a la ronda de velocidad</Button>
          )}
        </>
      )}

      {!isLive && <div className="tiny center">Modo local: solo este dispositivo ve la sala.</div>}
    </Screen>
  );
}
