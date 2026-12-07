import type { GradeBank } from '../types';
import ingles from './ingles';
import lenguaje from './lenguaje';
import matematicas from './matematicas';
import naturales from './naturales';
import sociales from './sociales';

/** Preguntas de 5°: 50 por materia. */
export const GRADO_5: GradeBank = { matematicas, lenguaje, naturales, sociales, ingles };
