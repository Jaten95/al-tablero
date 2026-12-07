import type { GradeBank } from './types';

export const GRADO_3: GradeBank = {
  matematicas: [
    { type: 'multiple', prompt: '¿Cuánto es 6 × 7?', correct: '42', wrong: ['36', '48', '49'] },
    {
      type: 'open',
      prompt: 'Si repartes 24 dulces en partes iguales entre 4 amigos, ¿cuántos recibe cada uno?',
      answer: '6 dulces.',
    },
  ],
  lenguaje: [
    {
      type: 'multiple',
      prompt: '¿Cuál de estas palabras es un verbo?',
      correct: 'Saltar',
      wrong: ['Mesa', 'Feliz', 'Azul'],
    },
    {
      type: 'open',
      prompt: 'Divide en sílabas la palabra "mariposa".',
      answer: 'Ma-ri-po-sa (4 sílabas).',
    },
  ],
  naturales: [
    {
      type: 'multiple',
      prompt: '¿Cuál de estos animales es herbívoro (come plantas)?',
      correct: 'La vaca',
      wrong: ['El león', 'El tiburón', 'El águila'],
    },
    {
      type: 'open',
      prompt: 'Nombra los tres estados del agua.',
      answer: 'Sólido (hielo), líquido y gaseoso (vapor).',
    },
  ],
  sociales: [
    {
      type: 'multiple',
      prompt: '¿Qué instrumento sirve para ubicar los puntos cardinales?',
      correct: 'La brújula',
      wrong: ['El termómetro', 'La regla', 'La balanza'],
    },
    {
      type: 'open',
      prompt: 'Nombra los cuatro puntos cardinales.',
      answer: 'Norte, sur, oriente (este) y occidente (oeste).',
    },
  ],
  ingles: [
    {
      type: 'multiple',
      prompt: '¿Qué significa "Monday"?',
      correct: 'Lunes',
      wrong: ['Martes', 'Domingo', 'Viernes'],
    },
    {
      type: 'open',
      prompt: 'Di tres colores en inglés.',
      answer: 'Por ejemplo: red, blue, green, yellow, black, white.',
    },
  ],
};
