import type { GradeBank } from './types';

export const GRADO_2: GradeBank = {
  matematicas: [
    { type: 'multiple', prompt: '¿Cuánto es 25 + 13?', correct: '38', wrong: ['37', '48', '28'] },
    {
      type: 'open',
      prompt: '¿Cuántas decenas hay en el número 70?',
      answer: '7 decenas.',
    },
  ],
  lenguaje: [
    {
      type: 'multiple',
      prompt: '¿Cuál de estas palabras es un sustantivo (el nombre de algo)?',
      correct: 'Árbol',
      wrong: ['Correr', 'Bonito', 'Rápido'],
    },
    {
      type: 'open',
      prompt: 'Di lo contrario (el antónimo) de "grande".',
      answer: 'Pequeño.',
    },
  ],
  naturales: [
    {
      type: 'multiple',
      prompt: '¿Qué necesita una planta para vivir?',
      correct: 'Agua, luz del sol y aire',
      wrong: ['Solo agua', 'Solo tierra', 'Solo oscuridad'],
    },
    {
      type: 'open',
      prompt: 'Nombra un animal que nace de un huevo.',
      answer: 'Por ejemplo: gallina, pato, tortuga, serpiente, pez.',
    },
  ],
  sociales: [
    {
      type: 'multiple',
      prompt: '¿Cuál es la capital de Colombia?',
      correct: 'Bogotá',
      wrong: ['Medellín', 'Cali', 'Bucaramanga'],
    },
    {
      type: 'open',
      prompt: 'Nombra dos medios de transporte que van por tierra.',
      answer: 'Por ejemplo: carro, bus, bicicleta, moto, tren.',
    },
  ],
  ingles: [
    {
      type: 'multiple',
      prompt: '¿Qué animal es "dog"?',
      correct: 'Perro',
      wrong: ['Gato', 'Pájaro', 'Pez'],
    },
    {
      type: 'open',
      prompt: '¿Cómo se dice "hola" y "adiós" en inglés?',
      answer: 'Hello y goodbye.',
    },
  ],
};
