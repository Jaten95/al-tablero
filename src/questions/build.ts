import type { MultipleChoiceData, OpenData } from './types';

/**
 * Pregunta de opción múltiple: primero la respuesta correcta y luego las tres incorrectas.
 * En el juego las opciones se muestran mezcladas.
 */
export function opcion(prompt: string, correct: string, ...wrong: string[]): MultipleChoiceData {
  return { type: 'multiple', prompt, correct, wrong };
}

/** Pregunta abierta: el grupo lee la respuesta y decide si el jugador acertó. */
export function abierta(prompt: string, answer: string): OpenData {
  return { type: 'open', prompt, answer };
}
