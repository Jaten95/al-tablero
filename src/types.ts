export const GRADES = [1, 2, 3, 4, 5] as const;
export type Grade = (typeof GRADES)[number];

export interface Player {
  id: string;
  name: string;
}

export interface GameSetup {
  players: Player[];
  grade: Grade;
}
