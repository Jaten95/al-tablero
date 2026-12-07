import type { GradeBank } from './types';

export const GRADO_5: GradeBank = {
  matematicas: [
    {
      type: 'multiple',
      prompt: '¿Cuánto es 0,5 + 0,25?',
      correct: '0,75',
      wrong: ['0,30', '0,525', '7,5'],
    },
    {
      type: 'open',
      prompt: '¿Cuál es el área de un rectángulo de 8 cm de largo y 3 cm de ancho?',
      answer: '24 cm².',
    },
  ],
  lenguaje: [
    {
      type: 'multiple',
      prompt: '¿Cuál de estas palabras es aguda (la fuerza de voz va en la última sílaba)?',
      correct: 'Canción',
      wrong: ['Mesa', 'Árbol', 'Lápiz'],
    },
    {
      type: 'open',
      prompt: '¿Cuál es el sujeto en la oración "Mi abuela cocina arepas"?',
      answer: 'Mi abuela.',
    },
  ],
  naturales: [
    {
      type: 'multiple',
      prompt: '¿Cuál es el planeta más cercano al Sol?',
      correct: 'Mercurio',
      wrong: ['Venus', 'Tierra', 'Marte'],
    },
    {
      type: 'open',
      prompt: '¿Cuál es la unidad básica de todos los seres vivos?',
      answer: 'La célula.',
    },
  ],
  sociales: [
    {
      type: 'multiple',
      prompt: '¿En qué año fue el Grito de Independencia de Colombia (20 de julio)?',
      correct: '1810',
      wrong: ['1492', '1819', '1910'],
    },
    {
      type: 'open',
      prompt: '¿Cuáles son las tres ramas del poder público en Colombia?',
      answer: 'Ejecutiva, legislativa y judicial.',
    },
  ],
  ingles: [
    {
      type: 'multiple',
      prompt: 'Completa: "She ___ a teacher."',
      correct: 'is',
      wrong: ['are', 'am', 'be'],
    },
    {
      type: 'open',
      prompt: '¿Cómo se pregunta en inglés "¿Cuántos años tienes?"?',
      answer: 'How old are you?',
    },
  ],
};
