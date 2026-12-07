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

export function getQuestions(subject: SubjectId, grade: Grade): Question[] {
  return BANKS[grade][subject].map((data, i) => ({
    ...data,
    id: `g${grade}-${subject}-${i + 1}`,
    subject,
    grade,
  }));
}
