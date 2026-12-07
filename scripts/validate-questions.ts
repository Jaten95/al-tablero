// Revisa el banco de preguntas. Uso: npm run validate
// Falla (código 1) si algo está mal, para que no se publique un banco roto.
import { getQuestions } from '../src/questions';
import { SUBJECTS } from '../src/subjects';
import { GRADES } from '../src/types';

declare const process: { exit(code: number): never };

const EXPECTED_PER_SUBJECT = 50;
const MIN_PER_TYPE = 20;

const errors: string[] = [];
const warnings: string[] = [];
const norm = (t: string) => t.trim().toLowerCase().replace(/\s+/g, ' ');
const promptsByGrade = new Map<string, string>();
const rows: string[] = [];
let total = 0;

for (const grade of GRADES) {
  for (const subject of SUBJECTS) {
    const where = `${grade}° ${subject.short}`;
    const list = getQuestions(subject.id, grade);
    total += list.length;
    const mc = list.filter((q) => q.type === 'multiple').length;
    const open = list.length - mc;
    rows.push(`${where.padEnd(18)} ${String(list.length).padStart(3)} preguntas · ${mc} opción múltiple · ${open} abiertas`);

    if (list.length !== EXPECTED_PER_SUBJECT) {
      errors.push(`${where}: tiene ${list.length} preguntas (se esperan ${EXPECTED_PER_SUBJECT}).`);
    }
    if (mc < MIN_PER_TYPE || open < MIN_PER_TYPE) {
      warnings.push(`${where}: poca mezcla (${mc} de opción múltiple, ${open} abiertas).`);
    }

    const ids = new Set<string>();
    for (const q of list) {
      const label = `${where} · "${q.prompt}"`;
      if (ids.has(q.id)) errors.push(`${label}: pregunta repetida.`);
      ids.add(q.id);
      if (q.prompt.trim().length < 6) errors.push(`${label}: enunciado demasiado corto.`);

      // Misma pregunta = mismo enunciado y misma respuesta.
      const key = norm(`${q.prompt}|${q.type === 'multiple' ? q.correct : q.answer}`);
      const other = promptsByGrade.get(key);
      if (other && other.startsWith(`${grade}°`)) errors.push(`${label}: repetida también en ${other}.`);
      else if (other) warnings.push(`${label}: la misma pregunta aparece en ${other}.`);
      promptsByGrade.set(key, where);

      if (q.type === 'multiple') {
        if (q.wrong.length !== 3) errors.push(`${label}: debe tener 3 opciones incorrectas (tiene ${q.wrong.length}).`);
        const options = [q.correct, ...q.wrong].map(norm);
        if (options.some((o) => o.length === 0)) errors.push(`${label}: hay una opción vacía.`);
        if (new Set(options).size !== options.length) errors.push(`${label}: hay opciones repetidas.`);
      } else if (q.answer.trim().length === 0) {
        errors.push(`${label}: falta la respuesta.`);
      }
    }
  }
}

console.log(rows.join('\n'));
console.log(`\nTotal: ${total} preguntas.`);
if (warnings.length) console.log(`\nAvisos (${warnings.length}):\n- ${warnings.join('\n- ')}`);
if (errors.length) {
  console.error(`\nErrores (${errors.length}):\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log('\nBanco de preguntas OK.');
