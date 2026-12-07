import { useState } from 'react';
import { Game } from './Game';
import { StartScreen } from './StartScreen';
import type { GameSetup } from './types';

export default function App() {
  const [setup, setSetup] = useState<GameSetup | null>(null);

  if (setup === null) {
    return <StartScreen onStart={setSetup} />;
  }

  return <Game setup={setup} onExit={() => setSetup(null)} />;
}
