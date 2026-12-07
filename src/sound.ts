/**
 * Sonidos del juego generados con Web Audio: no usan archivos, así que funcionan sin internet
 * y no hacen más pesada la app. Se pueden silenciar y la preferencia se guarda en el equipo.
 */

const STORAGE_KEY = 'al-tablero:sonido';
const MASTER_VOLUME = 0.6;

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
let muted = readMuted();

function readMuted(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'off';
  } catch {
    return false;
  }
}

export function isMuted(): boolean {
  return muted;
}

export function setMuted(value: boolean) {
  muted = value;
  try {
    window.localStorage.setItem(STORAGE_KEY, value ? 'off' : 'on');
  } catch {
    // Sin almacenamiento: solo dura mientras la app esté abierta.
  }
}

interface Audio {
  ctx: AudioContext;
  out: GainNode;
}

/** Crea el contexto de audio la primera vez (los navegadores lo exigen tras un clic). */
function audio(): Audio | null {
  if (muted || typeof window === 'undefined') return null;
  try {
    if (!ctx) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
      master = ctx.createGain();
      master.gain.value = MASTER_VOLUME;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return master ? { ctx, out: master } : null;
  } catch {
    return null;
  }
}

// Desbloquea el audio con el primer clic o tecla, para que el primer sonido no se pierda.
if (typeof window !== 'undefined') {
  const unlock = () => {
    audio();
    window.removeEventListener('pointerdown', unlock);
    window.removeEventListener('keydown', unlock);
  };
  window.addEventListener('pointerdown', unlock);
  window.addEventListener('keydown', unlock);
}

interface ToneOptions {
  freq: number;
  to?: number;
  dur: number;
  type?: OscillatorType;
  vol?: number;
  delay?: number;
}

function tone(a: Audio, { freq, to, dur, type = 'sine', vol = 0.3, delay = 0 }: ToneOptions) {
  const t0 = a.ctx.currentTime + delay;
  const osc = a.ctx.createOscillator();
  const gain = a.ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + Math.min(0.012, dur / 4));
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(a.out);
  osc.start(t0);
  osc.stop(t0 + dur + 0.03);
}

interface NoiseOptions {
  dur: number;
  freq: number;
  to?: number;
  q?: number;
  vol?: number;
  delay?: number;
}

/** Ruido filtrado: sirve para golpes, clics de cartas y el "fffsh" del volteo. */
function noise(a: Audio, { dur, freq, to, q = 1, vol = 0.3, delay = 0 }: NoiseOptions) {
  if (!noiseBuffer || noiseBuffer.sampleRate !== a.ctx.sampleRate) {
    noiseBuffer = a.ctx.createBuffer(1, a.ctx.sampleRate, a.ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const t0 = a.ctx.currentTime + delay;
  const src = a.ctx.createBufferSource();
  src.buffer = noiseBuffer;
  const filter = a.ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = q;
  filter.frequency.setValueAtTime(freq, t0);
  if (to) filter.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  const gain = a.ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + Math.min(0.006, dur / 4));
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(gain).connect(a.out);
  src.start(t0, Math.random() * 0.5);
  src.stop(t0 + dur + 0.03);
}

function play(fn: (a: Audio) => void) {
  const a = audio();
  if (!a) return;
  try {
    fn(a);
  } catch {
    // Un sonido que falla nunca debe romper el juego.
  }
}

export const sound = {
  /** Traqueteo del dado mientras rueda (se llama en cada cuadro del giro). */
  diceRattle: () =>
    play((a) => noise(a, { dur: 0.04, freq: 1600 + Math.random() * 1600, q: 3, vol: 0.4 })),

  /** Golpe del dado al caer. */
  diceLand: () =>
    play((a) => {
      tone(a, { freq: 160, to: 55, dur: 0.18, vol: 0.55 });
      noise(a, { dur: 0.06, freq: 900, q: 1.4, vol: 0.35 });
    }),

  /** "Tic" de la ficha por casilla; más grave cuando retrocede. */
  step: (back = false) =>
    play((a) => tone(a, { freq: back ? 520 : 880, dur: 0.06, type: 'triangle', vol: 0.2 })),

  /** Paso de la luz entre mazos en la ruleta de la carta final. */
  spot: () => play((a) => tone(a, { freq: 1046, dur: 0.07, type: 'triangle', vol: 0.16 })),

  /** Destello cuando se ilumina el mazo que hay que tocar. */
  deckGlow: () =>
    play((a) =>
      [1319, 1568, 2093].forEach((freq, i) =>
        tone(a, { freq, dur: 0.14, vol: 0.15, delay: i * 0.07 }),
      ),
    ),

  /** Clic de cada carta que pasa por el marco. */
  cardTick: () => play((a) => noise(a, { dur: 0.02, freq: 3200, q: 4, vol: 0.32 })),

  /** La tira de cartas se detiene en la elegida. */
  cardStop: () =>
    play((a) => {
      tone(a, { freq: 660, dur: 0.1, type: 'triangle', vol: 0.22 });
      tone(a, { freq: 990, dur: 0.16, type: 'triangle', vol: 0.2, delay: 0.08 });
    }),

  /** "Fffsh" del volteo de la carta. */
  flip: () => play((a) => noise(a, { dur: 0.3, freq: 600, to: 3600, q: 0.8, vol: 0.35 })),

  /** Respuesta correcta. */
  correct: () =>
    play((a) =>
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) =>
        tone(a, { freq, dur: i === 3 ? 0.38 : 0.14, type: 'triangle', vol: 0.24, delay: i * 0.09 }),
      ),
    ),

  /** Respuesta incorrecta. */
  wrong: () =>
    play((a) => {
      tone(a, { freq: 330, to: 300, dur: 0.2, type: 'sawtooth', vol: 0.09 });
      tone(a, { freq: 247, to: 185, dur: 0.36, type: 'sawtooth', vol: 0.09, delay: 0.18 });
    }),

  /** Se acabó el tiempo. */
  timeUp: () =>
    play((a) => {
      tone(a, { freq: 180, dur: 0.55, type: 'square', vol: 0.07 });
      tone(a, { freq: 120, dur: 0.55, type: 'square', vol: 0.06, delay: 0.04 });
    }),

  /** Tic-tac de los últimos segundos del reloj. */
  tick: (high: boolean) =>
    play((a) => tone(a, { freq: high ? 1500 : 1100, dur: 0.04, type: 'square', vol: 0.06 })),

  /** Fanfarria del ganador. */
  win: () =>
    play((a) => {
      [392, 523.25, 659.25, 783.99].forEach((freq, i) =>
        tone(a, { freq, dur: 0.15, type: 'triangle', vol: 0.22, delay: i * 0.12 }),
      );
      [523.25, 659.25, 783.99, 1046.5].forEach((freq) =>
        tone(a, { freq, dur: 0.9, type: 'triangle', vol: 0.12, delay: 0.52 }),
      );
    }),
};
