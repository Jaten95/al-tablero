export type SubjectId = 'matematicas' | 'lenguaje' | 'naturales' | 'sociales' | 'ingles';

export interface Subject {
  id: SubjectId;
  name: string;
  icon: string;
  color: string;
  textColor: string;
}

export const SUBJECTS: readonly Subject[] = [
  { id: 'matematicas', name: 'Matemáticas', icon: '🔢', color: '#1e90ff', textColor: '#ffffff' },
  { id: 'lenguaje', name: 'Lengua Castellana', icon: '📖', color: '#e5383b', textColor: '#ffffff' },
  { id: 'naturales', name: 'Ciencias Naturales', icon: '🌱', color: '#2dc653', textColor: '#0b2e13' },
  { id: 'sociales', name: 'Ciencias Sociales', icon: '🌎', color: '#ff8c42', textColor: '#3a1800' },
  { id: 'ingles', name: 'Inglés', icon: '🔤', color: '#ffd166', textColor: '#3a2d00' },
];

export const SUBJECT_BY_ID = Object.fromEntries(SUBJECTS.map((s) => [s.id, s])) as Record<
  SubjectId,
  Subject
>;
