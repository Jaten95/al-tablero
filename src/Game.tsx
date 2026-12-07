import { useEffect, useRef, useState } from 'react';
import { Board } from './Board';
import { BOARD, GOAL_INDEX, positionLabel, positionPhrase } from './board';
import { CardDraw } from './CardDraw';
import { Die, rollDie } from './Dice';
import { getQuestions, type Question } from './questions';
import { shuffle } from './random';
import { SUBJECT_BY_ID, type SubjectId } from './subjects';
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
const BACK_STEP_MS = reduceMotion ? 40 : 140;

/** Lanzamientos por turno, contando el primero. Si acierta puede seguir hasta este máximo. */
export const MAX_ROLLS_PER_TURN = 3;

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
  const [question, setQuestion] = useState<Question | null>(null);
  // Lanzamientos usados en el turno actual y casilla donde estaba antes del último lanzamiento.
  const [rollsUsed, setRollsUsed] = useState(0);
  const [fromPosition, setFromPosition] = useState(0);
  const alive = useRef(true);
  // Un mazo por materia: no se repite una pregunta hasta que se acaben todas.
  const decks = useRef<Partial<Record<SubjectId, Question[]>>>({});

  function drawQuestion(subject: SubjectId): Question | null {
    let deck = decks.current[subject];
    if (!deck || deck.length === 0) {
      deck = shuffle(getQuestions(subject, grade));
      decks.current[subject] = deck;
    }
    return deck.pop() ?? null;
  }

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const player = players[current];

  async function handleRoll() {
    if (phase !== 'idle' || rollsUsed >= MAX_ROLLS_PER_TURN) return;
    setPhase('rolling');
    setRollsUsed(rollsUsed + 1);
    setFromPosition(positions[current]);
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

    const tile = BOARD[pos].tile;
    const drawn = tile.kind === 'subject' ? drawQuestion(tile.subject) : null;
    if (!drawn) {
      nextTurn('');
      return;
    }
    setQuestion(drawn);
    setPhase('landed');
  }

  function nextTurn(prefix: string) {
    const next = (current + 1) % players.length;
    setCurrent(next);
    setQuestion(null);
    setRollsUsed(0);
    setPhase('idle');
    setMessage(`${prefix}Turno de ${players[next].name}.`);
  }

  const canRollAgain = rollsUsed < MAX_ROLLS_PER_TURN;

  async function handleAnswered(correct: boolean) {
    setQuestion(null);

    if (correct) {
      if (canRollAgain) {
        setPhase('idle');
        setMessage(
          `${player.name} acertó y lanza otra vez (${rollsUsed + 1} de ${MAX_ROLLS_PER_TURN}).`,
        );
      } else {
        nextTurn(`${player.name} acertó y usó sus ${MAX_ROLLS_PER_TURN} lanzamientos. `);
      }
      return;
    }

    // Falló: la ficha retrocede casilla por casilla hasta donde estaba antes de lanzar.
    setPhase('moving');
    let pos = positions[current];
    while (pos > fromPosition) {
      pos -= 1;
      const next = pos;
      setPositions((prev) => prev.map((p, i) => (i === current ? next : p)));
      await sleep(BACK_STEP_MS);
      if (!alive.current) return;
    }
    nextTurn(`${player.name} no acertó y volvió a ${positionPhrase(fromPosition)}. `);
  }

  function playAgain() {
    setPositions(players.map(() => 0));
    setCurrent(0);
    setRollsUsed(0);
    setQuestion(null);
    setDice(Array.from({ length: diceCount }, () => 1));
    setPhase('idle');
    setMessage(`Empieza ${players[0].name}.`);
  }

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

          <div className="rolls" aria-label={`Lanzamientos usados: ${rollsUsed} de ${MAX_ROLLS_PER_TURN}`}>
            <span>Lanzamientos</span>
            {Array.from({ length: MAX_ROLLS_PER_TURN }, (_, i) => (
              <span key={i} className={i < rollsUsed ? 'roll-dot used' : 'roll-dot'} aria-hidden="true" />
            ))}
          </div>

          <button
            className="btn btn-roll"
            type="button"
            disabled={phase !== 'idle'}
            onClick={handleRoll}
          >
            {rollsUsed > 0 ? 'Lanzar de nuevo' : diceCount === 1 ? 'Lanzar dado' : 'Lanzar dados'}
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

      {phase === 'landed' && question && (
        <CardDraw
          key={question.id}
          subject={SUBJECT_BY_ID[question.subject]}
          playerName={player.name}
          question={question}
          canRollAgain={canRollAgain}
          returnLabel={positionPhrase(fromPosition)}
          onFinish={handleAnswered}
        />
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
