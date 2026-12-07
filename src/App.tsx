import { useState } from 'react';
import { StartScreen } from './StartScreen';
import type { GameSetup } from './types';

export default function App() {
  const [setup, setSetup] = useState<GameSetup | null>(null);

  if (setup === null) {
    return <StartScreen onStart={setSetup} />;
  }

  // Placeholder hasta el paso 2 (tablero y turnos).
  return (
    <main className="screen">
      <h1>Partida lista</h1>
      <section className="card">
        <p>
          Grado {setup.grade}° · {setup.players.length} jugadores
        </p>
        <ol className="player-list">
          {setup.players.map((p, i) => (
            <li key={p.id}>
              <span>
                {i + 1}. {p.name}
              </span>
            </li>
          ))}
        </ol>
        <p className="muted">El tablero llega en el paso 2.</p>
      </section>
      <button className="btn" type="button" onClick={() => setSetup(null)}>
        Volver al inicio
      </button>
    </main>
  );
}
