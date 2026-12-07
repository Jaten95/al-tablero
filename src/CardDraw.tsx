import { useLayoutEffect, useRef, useState } from 'react';
import type { Question } from './questions';
import { shuffle } from './random';
import type { Subject } from './subjects';

// Tira de cartas boca abajo: pasa rápido, frena y se detiene en la carta TARGET.
const STRIP_COUNT = 36;
const TARGET = 30;
const CARD_W = 104;
const CARD_H = 146;
const GAP = 14;

const reduceMotion =
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const SPIN_MS = reduceMotion ? 300 : 3200;
const STOP_PAUSE_MS = reduceMotion ? 100 : 650;

type Stage = 'spinning' | 'stopped' | 'reveal';

interface Consequence {
  /** Si acierta, ¿le queda otro lanzamiento en este turno? */
  canRollAgain: boolean;
  /** Casilla a la que vuelve si falla. */
  returnLabel: string;
}

interface CardDrawProps extends Consequence {
  subject: Subject;
  playerName: string;
  question: Question;
  onFinish: (correct: boolean) => void;
}

export function CardDraw({
  subject,
  playerName,
  question,
  canRollAgain,
  returnLabel,
  onFinish,
}: CardDrawProps) {
  const windowRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(0);
  const [stage, setStage] = useState<Stage>('spinning');

  useLayoutEffect(() => {
    const el = windowRef.current;
    if (!el) return;
    const target = TARGET * (CARD_W + GAP) + CARD_W / 2 - el.clientWidth / 2;
    // Dos frames para que el navegador pinte la posición inicial antes de animar.
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setOffset(target));
    });
    const stopTimer = setTimeout(() => setStage('stopped'), SPIN_MS + 50);
    const revealTimer = setTimeout(() => setStage('reveal'), SPIN_MS + 50 + STOP_PAUSE_MS);
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      clearTimeout(stopTimer);
      clearTimeout(revealTimer);
    };
  }, []);

  return (
    <div className="overlay overlay-draw">
      <div
        className="draw"
        role="dialog"
        aria-modal="true"
        aria-labelledby="draw-title"
      >
        <h2 id="draw-title" className="draw-title">
          <span aria-hidden="true">{subject.icon}</span> {subject.name}: carta para {playerName}
        </h2>

        {stage === 'reveal' ? (
          <QuestionCard
            subject={subject}
            question={question}
            canRollAgain={canRollAgain}
            returnLabel={returnLabel}
            onFinish={onFinish}
          />
        ) : (
          <div className="strip-window" ref={windowRef} aria-hidden="true">
            <div
              className="strip"
              style={{
                gap: GAP,
                transform: `translateX(${-offset}px)`,
                transition: offset ? `transform ${SPIN_MS}ms cubic-bezier(0.08, 0.6, 0.12, 1)` : 'none',
              }}
            >
              {Array.from({ length: STRIP_COUNT }, (_, i) => (
                <CardBack
                  key={i}
                  subject={subject}
                  chosen={stage === 'stopped' && i === TARGET}
                />
              ))}
            </div>
            <div className="strip-marker" style={{ width: CARD_W + 14, height: CARD_H + 14 }} />
          </div>
        )}

        {stage !== 'reveal' && (
          <p className="muted draw-hint" aria-live="polite">
            {stage === 'spinning' ? 'Barajando cartas…' : '¡Esta es tu carta!'}
          </p>
        )}
      </div>
    </div>
  );
}

function CardBack({ subject, chosen }: { subject: Subject; chosen: boolean }) {
  return (
    <div
      className={chosen ? 'card-back chosen' : 'card-back'}
      style={{ width: CARD_W, height: CARD_H, backgroundColor: subject.color }}
    >
      <span className="card-back-icon">{subject.icon}</span>
      <span className="card-back-mark">?</span>
    </div>
  );
}

interface QuestionCardProps extends Consequence {
  subject: Subject;
  question: Question;
  onFinish: (correct: boolean) => void;
}

function QuestionCard({ subject, question, canRollAgain, returnLabel, onFinish }: QuestionCardProps) {
  const [options] = useState(() =>
    question.type === 'multiple' ? shuffle([question.correct, ...question.wrong]) : [],
  );
  const [picked, setPicked] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [judged, setJudged] = useState<boolean | null>(null);

  let correct: boolean | null = null;
  if (question.type === 'multiple' && picked !== null) correct = picked === question.correct;
  if (question.type === 'open' && judged !== null) correct = judged;

  return (
    <div className="qcard-scene">
      <div className="qcard">
        <div
          className="qcard-face qcard-back"
          style={{ backgroundColor: subject.color }}
          aria-hidden="true"
        >
          <span className="card-back-icon">{subject.icon}</span>
        </div>

        <div className="qcard-face qcard-front">
          <div className="qcard-head" style={{ background: subject.color, color: subject.textColor }}>
            <span aria-hidden="true">{subject.icon}</span>
            <span>{subject.name}</span>
            <span className="qcard-grade">{question.grade}°</span>
          </div>

          <div className="qcard-body">
            <span className="qcard-type">
              {question.type === 'multiple' ? 'Opción múltiple' : 'Pregunta abierta'}
            </span>
            <p className="qcard-prompt">{question.prompt}</p>

            {question.type === 'multiple' && (
              <div className="qcard-options">
                {options.map((opt, i) => {
                  let cls = 'qopt';
                  if (picked !== null && opt === question.correct) cls += ' right';
                  else if (picked === opt) cls += ' wrong';
                  return (
                    <button
                      key={opt}
                      type="button"
                      className={cls}
                      disabled={picked !== null}
                      onClick={() => setPicked(opt)}
                    >
                      <span className="qopt-letter">{String.fromCharCode(65 + i)}</span>
                      {opt}
                    </button>
                  );
                })}
              </div>
            )}

            {question.type === 'open' && !revealed && (
              <button className="btn" type="button" onClick={() => setRevealed(true)}>
                Ver respuesta
              </button>
            )}

            {question.type === 'open' && revealed && (
              <>
                <div className="qcard-answer">
                  <strong>Respuesta:</strong> {question.answer}
                </div>
                {judged === null && (
                  <div className="judge">
                    <span>¿Respondió bien?</span>
                    <button className="btn" type="button" onClick={() => setJudged(true)}>
                      Sí
                    </button>
                    <button className="btn btn-no" type="button" onClick={() => setJudged(false)}>
                      No
                    </button>
                  </div>
                )}
              </>
            )}

            {correct !== null && (
              <div className={correct ? 'result ok' : 'result bad'} role="status">
                <span className="result-main">
                  {correct
                    ? '¡Correcto!'
                    : question.type === 'multiple'
                      ? `Era: ${question.correct}`
                      : 'Esta vez no.'}
                </span>
                <span className="result-note">
                  {correct
                    ? canRollAgain
                      ? 'Te quedas en esta casilla y lanzas otra vez.'
                      : 'Te quedas en esta casilla. Ya usaste tus lanzamientos.'
                    : `Vuelves a ${returnLabel}.`}
                </span>
              </div>
            )}

            {correct !== null && (
              <button className="btn btn-next" type="button" autoFocus onClick={() => onFinish(correct)}>
                {correct && canRollAgain ? 'Lanzar de nuevo' : correct ? 'Siguiente turno' : `Volver a ${returnLabel}`}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
