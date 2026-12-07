export const GRADES = [1, 2, 3, 4, 5] as const;
export type Grade = (typeof GRADES)[number];

/** Segundos para responder cada carta; null = sin límite de tiempo. */
export const ANSWER_TIMES = [60, 90, 120, null] as const;
export type AnswerTime = (typeof ANSWER_TIMES)[number];

export function answerTimeLabel(time: AnswerTime): string {
  if (time === null) return 'Sin tiempo';
  if (time === 90) return '1,5 min';
  return `${time / 60} min`;
}

export interface Player {
  id: string;
  name: string;
}

export interface GameSetup {
  players: Player[];
  grade: Grade;
  answerTime: AnswerTime;
}
