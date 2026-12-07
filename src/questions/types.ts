import type { SubjectId } from '../subjects';
import type { Grade } from '../types';

/** Opción múltiple: la respuesta correcta va aparte y las opciones se mezclan al mostrarlas. */
export interface MultipleChoiceData {
  type: 'multiple';
  prompt: string;
  correct: string;
  wrong: string[];
}

/** Abierta: el grupo lee la respuesta y decide si el jugador acertó. */
export interface OpenData {
  type: 'open';
  prompt: string;
  answer: string;
}

export type QuestionData = MultipleChoiceData | OpenData;

/** Preguntas de un grado, separadas por materia. TypeScript exige las cinco materias. */
export type GradeBank = Record<SubjectId, QuestionData[]>;

export type Question = QuestionData & {
  id: string;
  subject: SubjectId;
  grade: Grade;
};
