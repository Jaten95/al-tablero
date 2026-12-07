import { useState } from 'react';
import {
  DICE_OPTIONS,
  GRADES,
  type DiceCount,
  type GameSetup,
  type Grade,
  type Player,
} from './types';

const MIN_PLAYERS = 2;
const MAX_NAME_LENGTH = 20;

let nextPlayerId = 1;

interface StartScreenProps {
  onStart: (setup: GameSetup) => void;
}

export function StartScreen({ onStart }: StartScreenProps) {
  const [draft, setDraft] = useState('');
  const [players, setPlayers] = useState<Player[]>([]);
  const [grade, setGrade] = useState<Grade | null>(null);
  const [diceCount, setDiceCount] = useState<DiceCount>(1);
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
    onStart({ players, grade, diceCount });
  }

  const canStart = grade !== null && players.length >= MIN_PLAYERS;
  const missing = MIN_PLAYERS - players.length;

  return (
    <main className="screen">
      <h1>¡Al Tablero!</h1>

      <section className="card">
        <h2>Jugadores</h2>
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault();
            addPlayer();
          }}
        >
          <label className="sr-only" htmlFor="player-name">
            Nombre del jugador
          </label>
          <input
            id="player-name"
            value={draft}
            maxLength={MAX_NAME_LENGTH}
            placeholder="Nombre"
            autoComplete="off"
            onChange={(e) => {
              setDraft(e.target.value);
              if (error) setError('');
            }}
          />
          <button className="btn" type="submit">
            Agregar
          </button>
        </form>

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}

        <ol className="player-list">
          {players.map((p, i) => (
            <li key={p.id}>
              <span>
                {i + 1}. {p.name}
              </span>
              <button
                className="btn-ghost"
                type="button"
                onClick={() => removePlayer(p.id)}
                aria-label={`Quitar a ${p.name}`}
              >
                Quitar
              </button>
            </li>
          ))}
        </ol>

        {missing > 0 && (
          <p className="muted">
            Faltan {missing} {missing === 1 ? 'jugador' : 'jugadores'} para empezar.
          </p>
        )}
      </section>

      <section className="card">
        <h2>Grado</h2>
        <div className="grades" role="radiogroup" aria-label="Grado">
          {GRADES.map((g) => (
            <button
              key={g}
              type="button"
              role="radio"
              aria-checked={grade === g}
              className={grade === g ? 'grade selected' : 'grade'}
              onClick={() => setGrade(g)}
            >
              {g}°
            </button>
          ))}
        </div>
        <p className="muted">Se elige una vez para toda la partida.</p>
      </section>

      <section className="card">
        <h2>Dados</h2>
        <div className="options" role="radiogroup" aria-label="Cantidad de dados">
          {DICE_OPTIONS.map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={diceCount === n}
              className={diceCount === n ? 'option selected' : 'option'}
              onClick={() => setDiceCount(n)}
            >
              {n === 1 ? '1 dado' : '2 dados'}
            </button>
          ))}
        </div>
      </section>

      <button className="btn btn-start" type="button" disabled={!canStart} onClick={handleStart}>
        Empezar partida
      </button>
    </main>
  );
}
