// Posiciones de los puntos en una cuadrícula de 3x3 (0..8) para cada cara.
const PIPS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

export function rollDie(): number {
  return 1 + Math.floor(Math.random() * 6);
}

interface DieProps {
  value: number;
  rolling: boolean;
}

/** La cara se dibuja en SVG para que los puntos se vean nítidos a cualquier tamaño. */
export function Die({ value, rolling }: DieProps) {
  const on = PIPS[value] ?? [];
  return (
    <span className={rolling ? 'die rolling' : 'die'}>
      <svg viewBox="0 0 30 30" className="die-face" aria-hidden="true" focusable="false">
        {on.map((i) => (
          <circle key={i} cx={7.5 + (i % 3) * 7.5} cy={7.5 + Math.floor(i / 3) * 7.5} r={3.7} />
        ))}
      </svg>
    </span>
  );
}
