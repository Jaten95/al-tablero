import { getQuestions, type Question } from './questions';
import { shuffle } from './random';
import type { SubjectId } from './subjects';
import type { Grade } from './types';

/**
 * Mazos que no repiten preguntas:
 * - Cada materia de cada grado tiene su mazo. Ninguna pregunta se repite hasta usar todas.
 * - El avance se guarda en el equipo (funciona sin internet), así que sigue entre partidas
 *   y aunque se cierre la app.
 * - Al rebarajar, las últimas preguntas que salieron quedan al fondo para que no salgan seguidas.
 */

/** Cuántas de las últimas preguntas van al fondo al rebarajar. */
export const RECENT_BLOCK = 5;
const STORAGE_KEY = 'al-tablero:mazos:v1';

interface DeckState {
  /** Ids por salir, en orden. */
  remaining: string[];
  /** Ids que ya salieron en esta vuelta del mazo. */
  seen: string[];
  /** Últimos ids en salir (para el bloqueo al rebarajar). */
  recent: string[];
}

type Store = Record<string, DeckState>;

// Respaldo en memoria si el navegador no deja guardar.
let memoryStore: Store = {};

function load(): Store {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed as Store;
    }
  } catch {
    // Sin almacenamiento disponible: se usa la memoria.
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

/** Saca la siguiente pregunta del mazo de una materia y grado. */
export function drawFromDeck(grade: Grade, subject: SubjectId): Question | null {
  const bank = getQuestions(subject, grade);
  if (bank.length === 0) return null;
  const byId = new Map(bank.map((q) => [q.id, q]));
  const key = `${grade}-${subject}`;
  const store = load();
  const saved = store[key];

  // Solo ids que siguen existiendo (por si se editó el banco).
  let remaining = asList(saved?.remaining).filter((id) => byId.has(id));
  let seen = asList(saved?.seen).filter((id) => byId.has(id));
  const recent = asList(saved?.recent).filter((id) => byId.has(id));

  // Preguntas nuevas que se agregaron al banco a mitad de vuelta: entran al mazo.
  const known = new Set([...remaining, ...seen]);
  const added = bank.map((q) => q.id).filter((id) => !known.has(id));
  if (added.length > 0) remaining = shuffle([...remaining, ...added]);

  if (remaining.length === 0) {
    // Nueva vuelta: todo el banco mezclado, con las últimas en salir al fondo.
    const recentSet = new Set(recent);
    const fresh = shuffle(bank.map((q) => q.id).filter((id) => !recentSet.has(id)));
    remaining = [...fresh, ...shuffle(recent)];
    seen = [];
  }

  const id = remaining[0];
  store[key] = {
    remaining: remaining.slice(1),
    seen: [...seen, id],
    recent: [...recent.filter((r) => r !== id), id].slice(-RECENT_BLOCK),
  };
  save(store);
  return byId.get(id) ?? null;
}
