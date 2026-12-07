import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Board } from './Board';
import { BOARD, GOAL_INDEX, positionLabel, positionPhrase } from './board';
import { CardDraw } from './CardDraw';
import { Die, rollDie } from './Dice';
import { DiceIcon, ExitIcon, SubjectIcon, TrophyIcon } from './icons';
import type { Question } from './questions';
import { drawFromDeck } from './questionDeck';
import { sound } from './sound';
import { SoundToggle } from './SoundToggle';
import { SUBJECTS, SUBJECT_BY_ID, type SubjectId } from './subjects';
import { initial, tokenColor } from './tokens';
import { answerTimeLabel, type GameSetup } from './types';

/**
 * idle: puede lanzar · rolling/moving: animando · choosing: la luz salta entre mazos (carta final)
 * pick: debe tocar el mazo iluminado · drawing: carta en pantalla · finished: alguien ganó
 */
type Phase = 'idle' | 'rolling' | 'moving' | 'choosing' | 'pick' | 'drawing' | 'finished';

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const reduceMotion =
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const ROLL_FRAMES = reduceMotion ? 1 : 10;
const ROLL_FRAME_MS = 70;
const PAUSE_AFTER_ROLL_MS = reduceMotion ? 100 : 450;
const STEP_MS = reduceMotion ? 60 : 230;
const BACK_STEP_MS = reduceMotion ? 40 : 140;
// Ruleta de mazos para la carta final: la luz salta y va frenando.
const CHOOSE_STEPS = reduceMotion ? 1 : 14;
const CHOOSE_FIRST_MS = 70;
const CHOOSE_LAST_MS = 330;

/** Siempre se juega con un dado. */
const DICE_COUNT = 1;

/** Lanzamientos por turno, contando el primero. Si acierta puede seguir hasta este máximo. */
export const MAX_ROLLS_PER_TURN = 3;

interface GameProps {
  setup: GameSetup;
  onExit: () => void;
}

export function Game({ setup, onExit }: GameProps) {
  const { players, grade, answerTime } = setup;
  const [positions, setPositions] = useState<number[]>(() => players.map(() => 0));
  const [current, setCurrent] = useState(0);
  const [phase, setPhase] = useState<Phase>('idle');
  const [dice, setDice] = useState<number[]>(() => Array.from({ length: DICE_COUNT }, () => 1));
  const [message, setMessage] = useState(`Empieza ${players[0].name}.`);
  const [confirmExit, setConfirmExit] = useState(false);
  const [pickSubject, setPickSubject] = useState<SubjectId | null>(null);
  const [question, setQuestion] = useState<Question | null>(null);
  // Lanzamientos usados en el turno actual y casilla donde estaba antes del último lanzamiento.
  const [rollsUsed, setRollsUsed] = useState(0);
  const [fromPosition, setFromPosition] = useState(0);
  // Carta final: llegó a la meta y debe acertar para ganar. `spotlight` es el mazo que alumbra la ruleta.
  const [finalAttempt, setFinalAttempt] = useState(false);
  const [spotlight, setSpotlight] = useState<SubjectId | null>(null);
  const alive = useRef(true);
  const activeDeckRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  // Al iluminarse un mazo, el foco va a él para poder sacarlo también con el teclado.
  useEffect(() => {
    if (phase === 'pick') {
      activeDeckRef.current?.focus();
      sound.deckGlow();
    }
    if (phase === 'finished') sound.win();
  }, [phase]);

  const player = players[current];
  const canRollAgain = rollsUsed < MAX_ROLLS_PER_TURN;

  // Mazos sin repetición que se recuerdan entre partidas (ver questionDeck.ts).
  function drawQuestion(subject: SubjectId): Question | null {
    return drawFromDeck(grade, subject);
  }

  function setPosition(pos: number) {
    setPositions((prev) => prev.map((p, i) => (i === current ? pos : p)));
  }

  async function handleRoll() {
    if (phase !== 'idle' || !canRollAgain) return;
    setPhase('rolling');
    setRollsUsed(rollsUsed + 1);
    setFromPosition(positions[current]);
    setMessage(`${player.name} lanza…`);

    for (let f = 0; f < ROLL_FRAMES; f++) {
      setDice(Array.from({ length: DICE_COUNT }, rollDie));
      sound.diceRattle();
      await sleep(ROLL_FRAME_MS);
      if (!alive.current) return;
    }

    const result = Array.from({ length: DICE_COUNT }, rollDie);
    const total = result.reduce((a, b) => a + b, 0);
    setDice(result);
    sound.diceLand();
    setMessage(`${player.name} sacó ${total}.`);
    await sleep(PAUSE_AFTER_ROLL_MS);
    if (!alive.current) return;

    setPhase('moving');
    let pos = positions[current];
    const target = Math.min(pos + total, GOAL_INDEX);
    while (pos < target) {
      pos += 1;
      setPosition(pos);
      sound.step();
      await sleep(STEP_MS);
      if (!alive.current) return;
    }

    if (pos === GOAL_INDEX) {
      // No gana todavía: debe responder bien una carta de una materia al azar.
      setFinalAttempt(true);
      setMessage(`${player.name} llegó a la meta. Para ganar debe acertar la carta final.`);
      setPhase('choosing');
      const subject = await spinDecks();
      if (!subject) return;
      setPickSubject(subject);
      setMessage(`Carta final de ${SUBJECT_BY_ID[subject].name}. ¡Toca el mazo!`);
      setPhase('pick');
      return;
    }

    const tile = BOARD[pos].tile;
    if (tile.kind !== 'subject') {
      nextTurn('');
      return;
    }
    setPickSubject(tile.subject);
    setMessage(`${player.name} cayó en ${SUBJECT_BY_ID[tile.subject].name}. ¡Toca el mazo!`);
    setPhase('pick');
  }

  /** La luz recorre los mazos, frena y se detiene en una materia al azar. */
  async function spinDecks(): Promise<SubjectId | null> {
    const start = Math.floor(Math.random() * SUBJECTS.length);
    const steps = CHOOSE_STEPS + Math.floor(Math.random() * SUBJECTS.length);
    let index = start;
    for (let s = 0; s < steps; s++) {
      index = (start + s) % SUBJECTS.length;
      setSpotlight(SUBJECTS[index].id);
      sound.spot();
      const t = steps > 1 ? s / (steps - 1) : 1;
      await sleep(CHOOSE_FIRST_MS + (CHOOSE_LAST_MS - CHOOSE_FIRST_MS) * t * t);
      if (!alive.current) return null;
    }
    setSpotlight(null);
    return SUBJECTS[index].id;
  }

  function handleDeckClick(subject: SubjectId) {
    if (phase !== 'pick' || subject !== pickSubject) return;
    const drawn = drawQuestion(subject);
    if (!drawn) {
      nextTurn('');
      return;
    }
    setQuestion(drawn);
    setPhase('drawing');
  }

  function nextTurn(prefix: string) {
    const next = (current + 1) % players.length;
    setCurrent(next);
    setQuestion(null);
    setPickSubject(null);
    setFinalAttempt(false);
    setRollsUsed(0);
    setPhase('idle');
    setMessage(`${prefix}Turno de ${players[next].name}.`);
  }

  async function handleAnswered(correct: boolean) {
    setQuestion(null);
    setPickSubject(null);

    if (correct && finalAttempt) {
      setFinalAttempt(false);
      setMessage(`¡${player.name} acertó la carta final y ganó!`);
      setPhase('finished');
      return;
    }

    if (correct) {
      if (canRollAgain) {
        setPhase('idle');
        setMessage(`${player.name} acertó y lanza otra vez (${rollsUsed + 1} de ${MAX_ROLLS_PER_TURN}).`);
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
      setPosition(pos);
      sound.step(true);
      await sleep(BACK_STEP_MS);
      if (!alive.current) return;
    }
    nextTurn(
      finalAttempt
        ? `${player.name} falló la carta final y volvió a ${positionPhrase(fromPosition)}. `
        : `${player.name} no acertó y volvió a ${positionPhrase(fromPosition)}. `,
    );
  }

  function playAgain() {
    setPositions(players.map(() => 0));
    setCurrent(0);
    setRollsUsed(0);
    setQuestion(null);
    setPickSubject(null);
    setFinalAttempt(false);
    setSpotlight(null);
    setDice(Array.from({ length: DICE_COUNT }, () => 1));
    setPhase('idle');
    setMessage(`Empieza ${players[0].name}.`);
  }

  const pickInfo = phase === 'pick' && pickSubject !== null ? SUBJECT_BY_ID[pickSubject] : null;
  const choosing = phase === 'choosing';
  const focusDecks = pickInfo !== null || choosing;

  return (
    <main className="game paper">
      <header className="game-header">
        <h1 className="game-logo">
          ¡Al <mark>Tablero!</mark>
        </h1>
        <span className="badge">Grado {grade}°</span>
        <span className="badge">{answerTime === null ? 'Sin tiempo' : `Tiempo: ${answerTimeLabel(answerTime)}`}</span>
        <SoundToggle />
        {confirmExit ? (
          <span className="exit-confirm">
            ¿Salir de la partida?
            <button className="btn btn-red" type="button" onClick={onExit}>
              Sí
            </button>
            <button className="btn" type="button" onClick={() => setConfirmExit(false)}>
              No
            </button>
          </span>
        ) : (
          <button className="btn" type="button" onClick={() => setConfirmExit(true)}>
            <ExitIcon />
            Salir
          </button>
        )}
      </header>

      <div className="game-layout">
        <Board players={players} positions={positions} currentIndex={current}>
          <p className="center-title">
            {choosing ? (
              <>
                <strong>Carta final:</strong> eligiendo materia…
              </>
            ) : pickInfo ? (
              <>
                {finalAttempt ? 'Carta final: toca ' : 'Toca el mazo de '}
                <strong>{pickInfo.short}</strong>
              </>
            ) : (
              'Mazos de cartas'
            )}
          </p>

          <div className="decks">
            {SUBJECTS.map((s) => {
              const active = pickInfo?.id === s.id;
              const spot = choosing && spotlight === s.id;
              const dim = focusDecks && !active && !spot;
              return (
                <button
                  key={s.id}
                  ref={active ? activeDeckRef : undefined}
                  type="button"
                  className={active ? 'deck active' : spot ? 'deck spot' : dim ? 'deck dim' : 'deck'}
                  disabled={!active}
                  onClick={() => handleDeckClick(s.id)}
                  aria-label={active ? `Sacar una carta de ${s.name}` : `Mazo de ${s.name}`}
                >
                  <span className="deck-stack" style={{ '--deck': s.color } as CSSProperties}>
                    <span className="deck-card c3" />
                    <span className="deck-card c2" />
                    <span className="deck-card c1">
                      <SubjectIcon subject={s.id} />
                    </span>
                  </span>
                  <span className="deck-name">{s.short}</span>
                </button>
              );
            })}
          </div>

          <div className="dice" aria-hidden="true">
            {dice.map((value, i) => (
              <Die key={i} value={value} rolling={phase === 'rolling'} />
            ))}
          </div>

          <div className="rolls" aria-label={`Lanzamientos usados: ${rollsUsed} de ${MAX_ROLLS_PER_TURN}`}>
            <span>Lanzamientos</span>
            {Array.from({ length: MAX_ROLLS_PER_TURN }, (_, i) => (
              <span key={i} className={i < rollsUsed ? 'roll-box used' : 'roll-box'} aria-hidden="true" />
            ))}
          </div>

          <button
            className="btn btn-yellow btn-roll"
            type="button"
            disabled={phase !== 'idle'}
            onClick={handleRoll}
          >
            <DiceIcon />
            {rollsUsed > 0 ? 'Lanzar de nuevo' : 'Lanzar dado'}
          </button>
        </Board>

        <aside className="panel">
          <div className="turn">
            <span className="token token-lg" style={{ background: tokenColor(current) }} aria-hidden="true">
              {initial(player.name)}
            </span>
            <div className="turn-text">
              <span className="turn-label">Turno de</span>
              <span className="turn-name">{player.name}</span>
            </div>
          </div>

          <p className="note status" aria-live="polite">
            {message}
          </p>

          <ol className="scoreboard" aria-label="Jugadores">
            {players.map((p, i) => (
              <li key={p.id} className={i === current ? 'active' : undefined}>
                <span className="token token-sm" style={{ background: tokenColor(i) }} aria-hidden="true">
                  {initial(p.name)}
                </span>
                <span className="score-name">{p.name}</span>
                <span className="score-where">{positionLabel(positions[i])}</span>
              </li>
            ))}
          </ol>

          <p className="panel-tip">
            La ruta da la vuelta completa al tablero. Al llegar a la meta sale una carta final de cualquier
            materia: si la aciertas, ganas; si no, vuelves a donde estabas.
          </p>
        </aside>
      </div>

      {phase === 'drawing' && question && (
        <CardDraw
          key={question.id}
          subject={SUBJECT_BY_ID[question.subject]}
          playerName={player.name}
          playerColor={tokenColor(current)}
          question={question}
          finalCard={finalAttempt}
          answerTime={answerTime}
          canRollAgain={canRollAgain}
          returnLabel={positionPhrase(fromPosition)}
          onFinish={handleAnswered}
        />
      )}

      {phase === 'finished' && (
        <div className="overlay">
          <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="winner-title">
            <span className="dialog-icon" aria-hidden="true">
              <TrophyIcon />
            </span>
            <h2 id="winner-title">¡Ganó {player.name}!</h2>
            <button className="btn btn-yellow" type="button" autoFocus onClick={playAgain}>
              Jugar otra vez
            </button>
            <button className="btn" type="button" onClick={onExit}>
              Nueva partida
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
