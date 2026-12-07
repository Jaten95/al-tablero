import { useState } from 'react';
import { SoundOffIcon, SoundOnIcon } from './icons';
import { isMuted, setMuted, sound } from './sound';

/** Botón para activar o silenciar los sonidos. La elección se recuerda en el equipo. */
export function SoundToggle({ className = '' }: { className?: string }) {
  const [muted, setMutedState] = useState(isMuted);

  function toggle() {
    const next = !muted;
    setMuted(next);
    setMutedState(next);
    if (!next) sound.spot();
  }

  const label = muted ? 'Activar sonido' : 'Silenciar sonido';
  return (
    <button
      className={`btn btn-icon ${className}`.trim()}
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
    >
      {muted ? <SoundOffIcon /> : <SoundOnIcon />}
    </button>
  );
}
