import { getQuestions, type Question } from './questions';
import { shuffle } from './random';
import type { SubjectId } from './subjects';
import type { Grade } from './types';

/**
 * Mazos que no repiten preguntas:
 * - Cada materia de cada grado tiene su mazo. Ninguna pregunta se repite hasta usar todas.
 * - El avance se guarda en el equipo (funciona sin internet), así que sigue entre partidas
 *   y aunque se cierre la app.
 * - Al rebarajar, las que salieron en la primera mitad de la vuelta anterior van primero
 *   (mezcladas) y las de la segunda mitad van después. Así una pregunta nunca vuelve a salir
 *   antes de que pase más o menos medio mazo (26 cartas con 50 preguntas).
 */

const STORAGE_KEY = 'al-tablero:mazos:v1';

interface DeckState {
  /** Ids por salir, en orden. */
  remaining: string[];
  /** Ids que ya salieron en esta vuelta, en el orden en que salieron. */
  seen: string[];
}

type Store = Record<string, DeckState>;

// Respaldo en memoria si el navegador no deja guardar.
let memoryStore: Store = {};

function load(): Store {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed as Store;
    }
  } catch {
    // Sin almacenamiento o datos dañados: se usa la memoria.
  }
  return memoryStore;
}

function save(store: Store) {
  memoryStore = store;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Sin almacenamiento disponible: queda en memoria mientras la app esté abierta.
  }
}

function asList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [];
}

/** Nueva vuelta: lo que salió temprano va primero y lo que salió tarde va al final. */
function reshuffle(allIds: string[], previousOrder: string[]): string[] {
  const all = new Set(allIds);
  const previous = [...new Set(previousOrder)].filter((id) => all.has(id));
  const seenBefore = new Set(previous);
  const neverSeen = allIds.filter((id) => !seenBefore.has(id));
  const half = Math.ceil(previous.length / 2);
  return [...shuffle([...neverSeen, ...previous.slice(0, half)]), ...shuffle(previous.slice(half))];
}

/** Saca la siguiente pregunta del mazo de una materia y grado. */
export function drawFromDeck(grade: Grade, subject: SubjectId): Question | null {
  const bank = getQuestions(subject, grade);
  if (bank.length === 0) return null;
  const allIds = bank.map((q) => q.id);
  const byId = new Map(bank.map((q) => [q.id, q]));
  const key = `${grade}-${subject}`;
  const store = load();
  const saved = store[key];

  // Solo ids que siguen existiendo (por si se editó el banco).
  let remaining = asList(saved?.remaining).filter((id) => byId.has(id));
  let seen = asList(saved?.seen).filter((id) => byId.has(id));

  // Preguntas nuevas que se agregaron al banco a mitad de vuelta: entran al mazo.
  const known = new Set([...remaining, ...seen]);
  const added = allIds.filter((id) => !known.has(id));
  if (added.length > 0 && remaining.length > 0) remaining = shuffle([...remaining, ...added]);

  if (remaining.length === 0) {
    remaining = reshuffle(allIds, seen);
    seen = [];
  }

  const id = remaining[0];
  store[key] = { remaining: remaining.slice(1), seen: [...seen, id] };
  save(store);
  return byId.get(id) ?? null;
}
