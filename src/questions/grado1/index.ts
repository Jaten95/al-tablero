import type { GradeBank } from '../types';
import ingles from './ingles';
import lenguaje from './lenguaje';
import matematicas from './matematicas';
import naturales from './naturales';
import sociales from './sociales';

/** Preguntas de 1°: 50 por materia. */
export const GRADO_1: GradeBank = { matematicas, lenguaje, naturales, sociales, ingles };
