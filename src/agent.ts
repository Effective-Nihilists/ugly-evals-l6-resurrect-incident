import type { CallCtx } from './host';

const tick = (): Promise<void> => new Promise((r) => setTimeout(r, 8));

/** Run one agent turn for `message`: stream a few text frames, then agent_finished. */
export async function runAgentTurn(message: string, ctx: CallCtx): Promise<void> {
  const words = `echo: ${message}`.split(' ');
  for (const w of words) {
    await tick();
    ctx.emit({ type: 'text', text: w });
  }
  await tick();
  ctx.emit({ type: 'agent_finished' });
}
