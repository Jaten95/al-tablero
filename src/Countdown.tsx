import { useEffect, useId, useRef, useState } from 'react';
import { sound } from './sound';

const URGENT_SECONDS = 10;

interface CountdownProps {
  /** Tiempo total en segundos. */
  seconds: number;
  /** Corre mientras sea true; al pasar a false se congela donde iba. */
  running: boolean;
  onExpire: () => void;
}

function format(ms: number): string {
  const total = Math.ceil(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/** Reloj de arena que se vacía y cuenta regresiva en minutos:segundos. */
export function Countdown({ seconds, running, onExpire }: CountdownProps) {
  const totalMs = seconds * 1000;
  const [remainingMs, setRemainingMs] = useState(totalMs);
  const expired = useRef(false);
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;
  // Ids de los recortes del SVG: useId trae ":" que no sirven en url(#...).
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');

  useEffect(() => {
    if (!running || expired.current) return;
    // Se mide contra el reloj real para que no se atrase aunque el intervalo se retrase.
    const endAt = Date.now() + remainingMs;
    let lastSecond = Math.ceil(remainingMs / 1000);
    const id = setInterval(() => {
      const left = Math.max(0, endAt - Date.now());
      setRemainingMs(left);
      // Tic-tac en los últimos segundos.
      const second = Math.ceil(left / 1000);
      if (second !== lastSecond && second > 0 && second <= URGENT_SECONDS) sound.tick(second % 2 === 0);
      lastSecond = second;
      if (left === 0 && !expired.current) {
        expired.current = true;
        clearInterval(id);
        onExpireRef.current();
      }
    }, 200);
    return () => clearInterval(id);
    // Solo reacciona a running: remainingMs se toma como punto de partida.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const fraction = totalMs > 0 ? remainingMs / totalMs : 0;
  const label = format(remainingMs);
  const urgent = running && remainingMs > 0 && remainingMs <= URGENT_SECONDS * 1000;
  const flowing = running && remainingMs > 0;
  const className = ['countdown', urgent && 'urgent', !running && 'stopped', remainingMs === 0 && 'done']
    .filter(Boolean)
    .join(' ');

  return (
    <div className={className} role="timer" aria-label={`Tiempo restante ${label}`}>
      <svg viewBox="0 0 40 56" className="hourglass" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id={`${uid}-top`}>
            <path d="M10 6H30C30 17 22.5 23 21 28H19C17.5 23 10 17 10 6Z" />
          </clipPath>
          <clipPath id={`${uid}-bot`}>
            <path d="M19 28H21C22.5 33 30 39 30 50H10C10 39 17.5 33 19 28Z" />
          </clipPath>
        </defs>
        <rect className="sand" x="8" y={6 + 22 * (1 - fraction)} width="24" height={22 * fraction} clipPath={`url(#${uid}-top)`} />
        <rect className="sand" x="8" y={50 - 22 * (1 - fraction)} width="24" height={22 * (1 - fraction)} clipPath={`url(#${uid}-bot)`} />
        {flowing && <line className="stream" x1="20" y1="27" x2="20" y2="50" />}
        <path className="glass" d="M10 6H30C30 17 22.5 23 21 28C22.5 33 30 39 30 50H10C10 39 17.5 33 19 28C17.5 23 10 17 10 6Z" />
        <path className="frame" d="M6 4.5H34M6 51.5H34" />
      </svg>
      <span className="countdown-time">{label}</span>
    </div>
  );
}
