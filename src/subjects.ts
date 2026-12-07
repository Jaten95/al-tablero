export type SubjectId = 'matematicas' | 'lenguaje' | 'naturales' | 'sociales' | 'ingles';

export interface Subject {
  id: SubjectId;
  name: string;
  /** Nombre corto para mazos y etiquetas. */
  short: string;
  color: string;
}

export const SUBJECTS: readonly Subject[] = [
  { id: 'matematicas', name: 'Matemáticas', short: 'Matemáticas', color: '#6B9BFF' },
  { id: 'lenguaje', name: 'Lengua Castellana', short: 'Lengua', color: '#FF7B7B' },
  { id: 'naturales', name: 'Ciencias Naturales', short: 'Naturales', color: '#4CCB8A' },
  { id: 'sociales', name: 'Ciencias Sociales', short: 'Sociales', color: '#FFA94D' },
  { id: 'ingles', name: 'Inglés', short: 'Inglés', color: '#FFD84D' },
];

export const SUBJECT_BY_ID = Object.fromEntries(SUBJECTS.map((s) => [s.id, s])) as Record<
  SubjectId,
  Subject
>;
