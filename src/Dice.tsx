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

export function Die({ value, rolling }: DieProps) {
  const on = PIPS[value] ?? [];
  return (
    <div className={rolling ? 'die rolling' : 'die'}>
      {Array.from({ length: 9 }, (_, i) => (
        <span key={i} className={on.includes(i) ? 'pip on' : 'pip'} />
      ))}
    </div>
  );
}
