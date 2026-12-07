// Colores de ficha distintos a los de las materias para que no se confundan con las casillas.
const TOKEN_COLORS = [
  '#6D4AFF',
  '#D43F86',
  '#0E8A7E',
  '#8D5524',
  '#2A5BD7',
  '#B5179E',
  '#2B9348',
  '#5C677D',
];

export function tokenColor(playerIndex: number): string {
  return TOKEN_COLORS[playerIndex % TOKEN_COLORS.length];
}

export function initial(name: string): string {
  return (Array.from(name)[0] ?? '?').toUpperCase();
}
