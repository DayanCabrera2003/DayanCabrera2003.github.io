// Sonidos sintetizados con Web Audio: sin archivos que descargar ni licencias que revisar. Cada
// función recibe el contexto y el instante de inicio, y conecta sus nodos al destino. Reciben un
// BaseAudioContext para poder probarlas con un OfflineAudioContext, que renderiza sin parlantes.
// Los volúmenes están pensados para parlantes de laptop: con valores más bajos los clics de 15 ms
// no se distinguían del silencio.

/** Un pitido corto con caída exponencial. */
export function beep(
  ctx: BaseAudioContext,
  t0: number,
  freq: number,
  dur: number,
  type: OscillatorType = 'square',
  vol = 0.05,
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

/** Tecla: un clic seco y agudo, con algo de variación para que no suene a metrónomo. */
export function keyClick(ctx: BaseAudioContext, t0: number, rand: () => number = Math.random): void {
  beep(ctx, t0, 1800 + rand() * 600, 0.03, 'square', 0.08);
}

/** Ruido blanco de una duración dada, como buffer reutilizable por los demás sonidos. */
function noiseBuffer(ctx: BaseAudioContext, seconds: number, rand: () => number): AudioBuffer {
  const buffer = ctx.createBuffer(1, Math.max(1, Math.floor(ctx.sampleRate * seconds)), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (rand() * 2 - 1) * 0.5;
  return buffer;
}

/** Ruido filtrado por un pasabanda: el zumbido grave de un monitor viejo. */
function hum(ctx: BaseAudioContext, t0: number, seconds: number, freq: number, vol: number, rand: () => number): void {
  const src = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  src.buffer = noiseBuffer(ctx, seconds, rand);
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = 4;
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start(t0);
}

/** Glitch: un chasquido de ruido y dos pitidos desafinados, menos de un quinto de segundo. */
export function glitchSound(ctx: BaseAudioContext, t0: number, rand: () => number = Math.random): void {
  hum(ctx, t0, 0.12, 900, 0.2, rand);
  beep(ctx, t0, 220 + rand() * 80, 0.08, 'sawtooth', 0.08);
  beep(ctx, t0 + 0.06, 1400 + rand() * 400, 0.05, 'square', 0.06);
}

/** Pitidos al azar de "pantalla de hackeo" sobre un zumbido filtrado. */
export function hackSound(ctx: BaseAudioContext, t0: number, seconds: number, rand: () => number = Math.random): void {
  for (let t = 0; t < seconds; t += 0.045 + rand() * 0.05) beep(ctx, t0 + t, 700 + rand() * 1800, 0.03, 'square', 0.06);
  hum(ctx, t0, seconds, 180, 0.25, rand);
}

/** Risa: cada "ja" es un pulso de sierra que cae de tono, con un vibrato rápido. */
export function laughSound(ctx: BaseAudioContext, t0: number, count: number): void {
  for (let i = 0; i < count; i++) {
    const start = t0 + i * 0.19;
    const base = 330 - i * 9;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const lfo = ctx.createOscillator();
    const depth = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(base, start);
    osc.frequency.exponentialRampToValueAtTime(base * 0.7, start + 0.14);
    lfo.frequency.value = 28;
    depth.gain.value = 18;
    lfo.connect(depth).connect(osc.frequency);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.22, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.15);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    lfo.start(start);
    osc.stop(start + 0.17);
    lfo.stop(start + 0.17);
  }
}
