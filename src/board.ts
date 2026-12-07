import { SUBJECTS, type SubjectId } from './subjects';

export type Tile =
  | { kind: 'start' }
  | { kind: 'goal' }
  | { kind: 'subject'; subject: SubjectId };

export interface BoardCell {
  tile: Tile;
  row: number;
  col: number;
}

/** Casillas por lado del tablero cuadrado. El camino recorre el borde. */
export const BOARD_SIDE = 10;

/**
 * Vuelta completa por el borde: arriba (izq→der), derecha (arriba→abajo),
 * abajo (der→izq) y subiendo por la izquierda hasta quedar justo debajo de la salida.
 */
function buildPath(): { row: number; col: number }[] {
  const n = BOARD_SIDE;
  const cells: { row: number; col: number }[] = [];
  for (let c = 0; c < n; c++) cells.push({ row: 0, col: c });
  for (let r = 1; r < n; r++) cells.push({ row: r, col: n - 1 });
  for (let c = n - 2; c >= 0; c--) cells.push({ row: n - 1, col: c });
  for (let r = n - 2; r >= 1; r--) cells.push({ row: r, col: 0 });
  return cells;
}

function buildBoard(): BoardCell[] {
  const path = buildPath();
  const last = path.length - 1;
  return path.map((pos, i) => {
    let tile: Tile;
    if (i === 0) tile = { kind: 'start' };
    else if (i === last) tile = { kind: 'goal' };
    else tile = { kind: 'subject', subject: SUBJECTS[(i - 1) % SUBJECTS.length].id };
    return { ...pos, tile };
  });
}

export const BOARD: readonly BoardCell[] = buildBoard();
export const GOAL_INDEX = BOARD.length - 1;

export function positionLabel(position: number): string {
  if (position === 0) return 'Salida';
  if (position === GOAL_INDEX) return 'Meta';
  return `Casilla ${position}`;
}

/** Para frases: "vuelves a la casilla 4", "vuelves a la salida". */
export function positionPhrase(position: number): string {
  if (position === 0) return 'la salida';
  if (position === GOAL_INDEX) return 'la meta';
  return `la casilla ${position}`;
}
