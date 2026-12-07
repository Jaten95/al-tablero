// Colores de ficha distintos a los de las materias para que no se confundan con las casillas.
const TOKEN_COLORS = [
  '#7b2cbf',
  '#ff4d9d',
  '#00a896',
  '#8d5524',
  '#212529',
  '#4361ee',
  '#b5179e',
  '#2b9348',
];

export function tokenColor(playerIndex: number): string {
  return TOKEN_COLORS[playerIndex % TOKEN_COLORS.length];
}

export function initial(name: string): string {
  return (Array.from(name)[0] ?? '?').toUpperCase();
}
