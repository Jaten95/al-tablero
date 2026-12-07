import { useEffect, useRef, useState } from 'react';
import { Board } from './Board';
import { BOARD, GOAL_INDEX, positionLabel } from './board';
import { Die, rollDie } from './Dice';
import { SUBJECT_BY_ID } from './subjects';
import { initial, tokenColor } from './tokens';
import type { GameSetup } from './types';

type Phase = 'idle' | 'rolling' | 'moving' | 'landed' | 'finished';

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const reduceMotion =
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const ROLL_FRAMES = reduceMotion ? 1 : 10;
const ROLL_FRAME_MS = 70;
const PAUSE_AFTER_ROLL_MS = reduceMotion ? 100 : 450;
const STEP_MS = reduceMotion ? 60 : 230;

interface GameProps {
  setup: GameSetup;
  onExit: () => void;
}

export function Game({ setup, onExit }: GameProps) {
  const { players, grade, diceCount } = setup;
  const [positions, setPositions] = useState<number[]>(() => players.map(() => 0));
  const [current, setCurrent] = useState(0);
  const [phase, setPhase] = useState<Phase>('idle');
  const [dice, setDice] = useState<number[]>(() => Array.from({ length: diceCount }, () => 1));
  const [message, setMessage] = useState(`Empieza ${players[0].name}.`);
  const [confirmExit, setConfirmExit] = useState(false);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const player = players[current];

  async function handleRoll() {
    if (phase !== 'idle') return;
    setPhase('rolling');
    setMessage(`${player.name} lanza…`);

    for (let f = 0; f < ROLL_FRAMES; f++) {
      setDice(Array.from({ length: diceCount }, rollDie));
      await sleep(ROLL_FRAME_MS);
      if (!alive.current) return;
    }

    const result = Array.from({ length: diceCount }, rollDie);
    const total = result.reduce((a, b) => a + b, 0);
    setDice(result);
    setMessage(`${player.name} sacó ${total}.`);
    await sleep(PAUSE_AFTER_ROLL_MS);
    if (!alive.current) return;

    setPhase('moving');
    let pos = positions[current];
    const target = Math.min(pos + total, GOAL_INDEX);
    while (pos < target) {
      pos += 1;
      const next = pos;
      setPositions((prev) => prev.map((p, i) => (i === current ? next : p)));
      await sleep(STEP_MS);
      if (!alive.current) return;
    }

    if (pos === GOAL_INDEX) {
      setMessage(`¡${player.name} llegó a la meta!`);
      setPhase('finished');
      return;
    }
    setPhase('landed');
  }

  function nextTurn() {
    const next = (current + 1) % players.length;
    setCurrent(next);
    setPhase('idle');
    setMessage(`Turno de ${players[next].name}.`);
  }

  function playAgain() {
    setPositions(players.map(() => 0));
    setCurrent(0);
    setDice(Array.from({ length: diceCount }, () => 1));
    setPhase('idle');
    setMessage(`Empieza ${players[0].name}.`);
  }

  const landedTile = BOARD[positions[current]].tile;
  const landedSubject = landedTile.kind === 'subject' ? SUBJECT_BY_ID[landedTile.subject] : null;

  return (
    <main className="game">
      <header className="game-header">
        <h1 className="game-title">¡Al Tablero!</h1>
        <span className="badge">Grado {grade}°</span>
        {confirmExit ? (
          <span className="exit-confirm">
            ¿Salir de la partida?
            <button className="btn-ghost" type="button" onClick={onExit}>
              Sí
            </button>
            <button className="btn-ghost btn-ghost-neutral" type="button" onClick={() => setConfirmExit(false)}>
              No
            </button>
          </span>
        ) : (
          <button className="btn-ghost" type="button" onClick={() => setConfirmExit(true)}>
            Salir
          </button>
        )}
      </header>

      <div className="game-layout">
        <Board players={players} positions={positions} currentIndex={current} />

        <aside className="panel">
          <div className="turn">
            <span className="dot dot-lg" style={{ background: tokenColor(current) }} aria-hidden="true">
              {initial(player.name)}
            </span>
            <span>Turno de {player.name}</span>
          </div>

          <div className="dice" aria-hidden="true">
            {dice.map((value, i) => (
              <Die key={i} value={value} rolling={phase === 'rolling'} />
            ))}
          </div>

          <button
            className="btn btn-roll"
            type="button"
            disabled={phase !== 'idle'}
            onClick={handleRoll}
          >
            {diceCount === 1 ? 'Lanzar dado' : 'Lanzar dados'}
          </button>

          <p className="status" aria-live="polite">
            {message}
          </p>

          <ol className="scoreboard" aria-label="Jugadores">
            {players.map((p, i) => (
              <li key={p.id} className={i === current ? 'active' : undefined}>
                <span className="dot" style={{ background: tokenColor(i) }} aria-hidden="true">
                  {initial(p.name)}
                </span>
                <span>{p.name}</span>
                <span className="where">{positionLabel(positions[i])}</span>
              </li>
            ))}
          </ol>
        </aside>
      </div>

      {phase === 'landed' && landedSubject && (
        <div className="overlay">
          <div
            className="dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="landed-title"
            style={{ borderTop: `10px solid ${landedSubject.color}` }}
          >
            <div className="dialog-icon" aria-hidden="true">
              {landedSubject.icon}
            </div>
            <h2 id="landed-title">
              {player.name} cayó en {landedSubject.name}
            </h2>
            <p className="muted">Aquí saldrán las cartas de la materia (paso 3).</p>
            <button className="btn" type="button" autoFocus onClick={nextTurn}>
              Siguiente turno
            </button>
          </div>
        </div>
      )}

      {phase === 'finished' && (
        <div className="overlay">
          <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="winner-title">
            <div className="dialog-icon" aria-hidden="true">
              🏆
            </div>
            <h2 id="winner-title">¡Ganó {player.name}!</h2>
            <button className="btn" type="button" autoFocus onClick={playAgain}>
              Jugar otra vez
            </button>
            <button className="btn-ghost btn-ghost-neutral" type="button" onClick={onExit}>
              Nueva partida
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
