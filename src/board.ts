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

/** Columnas del tablero. Cada "carril" horizontal ocupa una fila completa. */
export const BOARD_COLS = 8;
/** Carriles horizontales; entre carril y carril hay una casilla que los conecta. */
const LANES = 4;

/** Camino en zigzag: izquierda→derecha, baja una casilla, derecha→izquierda, etc. */
function buildPath(): { row: number; col: number }[] {
  const cells: { row: number; col: number }[] = [];
  for (let lane = 0; lane < LANES; lane++) {
    const row = lane * 2;
    const leftToRight = lane % 2 === 0;
    for (let i = 0; i < BOARD_COLS; i++) {
      cells.push({ row, col: leftToRight ? i : BOARD_COLS - 1 - i });
    }
    if (lane < LANES - 1) {
      cells.push({ row: row + 1, col: leftToRight ? BOARD_COLS - 1 : 0 });
    }
  }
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

/** Para frases: "vuelves a la casilla 4", "vuelves a la salida". */
export function positionPhrase(position: number): string {
  if (position === 0) return 'la salida';
  if (position === GOAL_INDEX) return 'la meta';
  return `la casilla ${position}`;
}

export function positionLabel(position: number): string {
  if (position === 0) return 'Salida';
  if (position === GOAL_INDEX) return 'Meta';
  return `Casilla ${position}`;
}
