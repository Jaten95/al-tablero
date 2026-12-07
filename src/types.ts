export const GRADES = [1, 2, 3, 4, 5] as const;
export type Grade = (typeof GRADES)[number];

export const DICE_OPTIONS = [1, 2] as const;
export type DiceCount = (typeof DICE_OPTIONS)[number];

export interface Player {
  id: string;
  name: string;
}

export interface GameSetup {
  players: Player[];
  grade: Grade;
  diceCount: DiceCount;
}
