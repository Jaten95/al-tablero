import type { SubjectId } from '../subjects';
import type { Grade } from '../types';
import { GRADO_1 } from './grado1';
import { GRADO_2 } from './grado2';
import { GRADO_3 } from './grado3';
import { GRADO_4 } from './grado4';
import { GRADO_5 } from './grado5';
import type { GradeBank, Question } from './types';

export type { Question } from './types';

const BANKS: Record<Grade, GradeBank> = {
  1: GRADO_1,
  2: GRADO_2,
  3: GRADO_3,
  4: GRADO_4,
  5: GRADO_5,
};

/** Id estable a partir del enunciado y la respuesta: no cambia si se reordenan o agregan preguntas. */
function hash(text: string): string {
  let h = 5381;
  for (const ch of text) h = (Math.imul(h, 33) + (ch.codePointAt(0) ?? 0)) >>> 0;
  return h.toString(36);
}

const cache = new Map<string, Question[]>();

export function getQuestions(subject: SubjectId, grade: Grade): Question[] {
  const key = `${grade}-${subject}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const list = BANKS[grade][subject].map((data) => ({
    ...data,
    id: `g${grade}-${subject}-${hash(`${data.prompt}|${data.type === 'multiple' ? data.correct : data.answer}`)}`,
    subject,
    grade,
  }));
  cache.set(key, list);
  return list;
}
