import type { GradeBank } from './types';

export const GRADO_1: GradeBank = {
  matematicas: [
    { type: 'multiple', prompt: '¿Cuánto es 3 + 4?', correct: '7', wrong: ['6', '8', '5'] },
    {
      type: 'open',
      prompt: 'Cuenta de 2 en 2 desde el 2 hasta el 10.',
      answer: '2, 4, 6, 8, 10',
    },
  ],
  lenguaje: [
    {
      type: 'multiple',
      prompt: '¿Cuál de estas palabras empieza con la letra M?',
      correct: 'Mesa',
      wrong: ['Casa', 'Perro', 'Luna'],
    },
    {
      type: 'open',
      prompt: 'Di dos palabras que rimen con "gato".',
      answer: 'Por ejemplo: pato, zapato, plato, rato.',
    },
  ],
  naturales: [
    {
      type: 'multiple',
      prompt: '¿Con qué parte del cuerpo olemos?',
      correct: 'La nariz',
      wrong: ['Los ojos', 'Las orejas', 'Las manos'],
    },
    {
      type: 'open',
      prompt: 'Nombra los cinco sentidos.',
      answer: 'Vista, oído, olfato, gusto y tacto.',
    },
  ],
  sociales: [
    {
      type: 'multiple',
      prompt: '¿Cuáles son los colores de la bandera de Colombia?',
      correct: 'Amarillo, azul y rojo',
      wrong: ['Verde, blanco y rojo', 'Azul, blanco y rojo', 'Amarillo, verde y azul'],
    },
    {
      type: 'open',
      prompt: '¿Cómo se llama la persona que dirige el colegio?',
      answer: 'El rector o la rectora (también se dice director o directora).',
    },
  ],
  ingles: [
    {
      type: 'multiple',
      prompt: '¿Cómo se dice "rojo" en inglés?',
      correct: 'Red',
      wrong: ['Blue', 'Green', 'Yellow'],
    },
    {
      type: 'open',
      prompt: 'Cuenta del 1 al 5 en inglés.',
      answer: 'One, two, three, four, five.',
    },
  ],
};
