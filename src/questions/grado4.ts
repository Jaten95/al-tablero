import type { GradeBank } from './types';

export const GRADO_4: GradeBank = {
  matematicas: [
    {
      type: 'multiple',
      prompt: '¿Qué fracción es equivalente a 1/2?',
      correct: '2/4',
      wrong: ['1/3', '2/3', '3/4'],
    },
    {
      type: 'open',
      prompt: '¿Cuál es el perímetro de un cuadrado de 5 cm de lado?',
      answer: '20 cm.',
    },
  ],
  lenguaje: [
    {
      type: 'multiple',
      prompt: 'En la oración "El perro negro ladra", ¿cuál palabra es un adjetivo?',
      correct: 'negro',
      wrong: ['perro', 'ladra', 'el'],
    },
    {
      type: 'open',
      prompt: 'Di un sinónimo de "feliz".',
      answer: 'Por ejemplo: contento, alegre.',
    },
  ],
  naturales: [
    {
      type: 'multiple',
      prompt: '¿Qué órgano bombea la sangre por todo el cuerpo?',
      correct: 'El corazón',
      wrong: ['Los pulmones', 'El estómago', 'El cerebro'],
    },
    {
      type: 'open',
      prompt: '¿Qué gas toman las plantas del aire para hacer la fotosíntesis?',
      answer: 'Dióxido de carbono (CO₂).',
    },
  ],
  sociales: [
    {
      type: 'multiple',
      prompt: '¿Cuántas regiones naturales tiene Colombia?',
      correct: '6',
      wrong: ['4', '5', '8'],
    },
    {
      type: 'open',
      prompt: 'Nombra las tres cordilleras de Colombia.',
      answer: 'Occidental, Central y Oriental.',
    },
  ],
  ingles: [
    {
      type: 'multiple',
      prompt: '¿Cuál es el plural de "child"?',
      correct: 'Children',
      wrong: ['Childs', 'Childes', 'Childrens'],
    },
    {
      type: 'open',
      prompt: 'Traduce al inglés: "Yo tengo un gato".',
      answer: 'I have a cat.',
    },
  ],
};
