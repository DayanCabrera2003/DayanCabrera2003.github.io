import { glitchSound, hackSound, keyClick, laughSound } from './synth';

/** Renderiza un sonido sin parlantes y devuelve el pico de amplitud. */
async function peak(play: (ctx: OfflineAudioContext) => void, seconds = 0.5): Promise<number> {
  const ctx = new OfflineAudioContext(1, Math.ceil(44100 * seconds), 44100);
  play(ctx);
  const buffer = await ctx.startRendering();
  return buffer.getChannelData(0).reduce((max, v) => Math.max(max, Math.abs(v)), 0);
}

describe('sonidos sintetizados', () => {
  it('la tecla suena y es suave', async () => {
    const p = await peak((ctx) => keyClick(ctx, 0));
    // Audible en parlantes de laptop sin llegar a molestar.
    expect(p).toBeGreaterThan(0.05);
    expect(p).toBeLessThan(0.1);
  });

  it('el glitch suena', async () => {
    expect(await peak((ctx) => glitchSound(ctx, 0))).toBeGreaterThan(0);
  });

  it('la pantalla de hackeo y la risa suenan', async () => {
    expect(await peak((ctx) => hackSound(ctx, 0, 0.4), 0.5)).toBeGreaterThan(0);
    expect(await peak((ctx) => laughSound(ctx, 0, 2), 0.5)).toBeGreaterThan(0);
  });
});
