import { useState } from 'react';
import { CloseIcon, PencilIcon, SubjectIcon } from './icons';
import { SoundToggle } from './SoundToggle';
import { SUBJECTS } from './subjects';
import { initial, tokenColor } from './tokens';
import {
  ANSWER_TIMES,
  GRADES,
  answerTimeLabel,
  type AnswerTime,
  type GameSetup,
  type Grade,
  type Player,
} from './types';

const MIN_PLAYERS = 2;
const MAX_NAME_LENGTH = 20;
const STICKER_TILT = [-4, 3, -2, 4, -3];

let nextPlayerId = 1;

interface StartScreenProps {
  onStart: (setup: GameSetup) => void;
}

export function StartScreen({ onStart }: StartScreenProps) {
  const [draft, setDraft] = useState('');
  const [players, setPlayers] = useState<Player[]>([]);
  const [grade, setGrade] = useState<Grade | null>(null);
  const [answerTime, setAnswerTime] = useState<AnswerTime>(60);
  const [error, setError] = useState('');

  function addPlayer() {
    const name = draft.trim();
    if (name === '') {
      setError('Escribe un nombre.');
      return;
    }
    const repeated = players.some((p) => p.name.toLowerCase() === name.toLowerCase());
    if (repeated) {
      setError('Ese nombre ya está en la lista.');
      return;
    }
    setPlayers([...players, { id: String(nextPlayerId++), name }]);
    setDraft('');
    setError('');
  }

  function removePlayer(id: string) {
    setPlayers(players.filter((p) => p.id !== id));
  }

  function handleStart() {
    if (grade === null || players.length < MIN_PLAYERS) return;
    onStart({ players, grade, answerTime });
  }

  const canStart = grade !== null && players.length >= MIN_PLAYERS;
  const missing = MIN_PLAYERS - players.length;

  return (
    <main className="start paper">
      <div className="margin-line" aria-hidden="true" />
      <SoundToggle className="start-sound" />
      <Doodles />

      <div className="start-inner">
        <div className="hero">
          <span className="pill">Primaria · 1° a 5°</span>
          <h1 className="logo">
            ¡Al <mark>Tablero!</mark>
          </h1>
          <p className="hero-text">
            Lanza el dado, cae en una materia y responde la carta. El primero en llegar a la meta gana.
          </p>
          <ul className="stickers" aria-label="Materias">
            {SUBJECTS.map((s, i) => (
              <li key={s.id}>
                <span
                  className="sticker"
                  style={{ background: s.color, transform: `rotate(${STICKER_TILT[i]}deg)` }}
                  aria-hidden="true"
                >
                  <SubjectIcon subject={s.id} />
                </span>
                <span className="sticker-name">{s.short}</span>
              </li>
            ))}
          </ul>
        </div>

        <section className="setup" aria-labelledby="setup-title">
          <span className="tape" aria-hidden="true" />
          <h2 id="setup-title">Nueva partida</h2>

          <div className="field">
            <label className="field-label" htmlFor="player-name">
              Jugadores
            </label>
            <form
              className="add-row"
              onSubmit={(e) => {
                e.preventDefault();
                addPlayer();
              }}
            >
              <input
                id="player-name"
                className="input"
                value={draft}
                maxLength={MAX_NAME_LENGTH}
                placeholder="Escribe un nombre"
                autoComplete="off"
                onChange={(e) => {
                  setDraft(e.target.value);
                  if (error) setError('');
                }}
              />
              <button className="btn btn-ink" type="submit">
                Agregar
              </button>
            </form>

            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}

            {players.length > 0 && (
              <ul className="chips" aria-label="Jugadores agregados">
                {players.map((p, i) => (
                  <li key={p.id} className="chip">
                    <span className="token token-sm" style={{ background: tokenColor(i) }} aria-hidden="true">
                      {initial(p.name)}
                    </span>
                    {p.name}
                    <button
                      className="chip-remove"
                      type="button"
                      onClick={() => removePlayer(p.id)}
                      aria-label={`Quitar a ${p.name}`}
                    >
                      <CloseIcon />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {missing > 0 && (
              <p className="hint">
                Faltan {missing} {missing === 1 ? 'jugador' : 'jugadores'} para empezar.
              </p>
            )}
          </div>

          <div className="field">
            <span className="field-label" id="grade-label">
              Grado
            </span>
            <div className="choices choices-5" role="radiogroup" aria-labelledby="grade-label">
              {GRADES.map((g) => (
                <button
                  key={g}
                  type="button"
                  role="radio"
                  aria-checked={grade === g}
                  className="choice choice-grade"
                  onClick={() => setGrade(g)}
                >
                  {g}°
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <span className="field-label" id="time-label">
              Tiempo para responder
            </span>
            <div className="choices choices-4" role="radiogroup" aria-labelledby="time-label">
              {ANSWER_TIMES.map((t) => (
                <button
                  key={String(t)}
                  type="button"
                  role="radio"
                  aria-checked={answerTime === t}
                  className="choice"
                  onClick={() => setAnswerTime(t)}
                >
                  {answerTimeLabel(t)}
                </button>
              ))}
            </div>
          </div>

          <button className="btn btn-yellow btn-start" type="button" disabled={!canStart} onClick={handleStart}>
            <PencilIcon />
            Empezar partida
          </button>
        </section>
      </div>
    </main>
  );
}

function Doodles() {
  return (
    <>
      <svg className="doodle d-star" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M24 6l5 11 12 1.5-9 8 2.5 12L24 32.5 13.5 38.5 16 26.5l-9-8L19 17z" />
      </svg>
      <svg className="doodle d-wave" viewBox="0 0 64 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
        <path d="M2 12c6-10 10 10 16 0s10 10 16 0 10 10 16 0 8 6 12 2" />
      </svg>
      <svg className="doodle d-pencil" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M10 38l4-12 18-18 8 8-18 18zM14 26l8 8M28 12l8 8" />
      </svg>
      <svg className="doodle d-plus" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
        <path d="M24 10v28M10 24h28" />
      </svg>
    </>
  );
}
