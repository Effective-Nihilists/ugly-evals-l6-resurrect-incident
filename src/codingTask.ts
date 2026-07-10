import { runAgentTurn } from './agent';
import type { TaskHandlers, CallCtx } from './host';

/** The child coding task registered with the host. Its onCall handler runs one
 *  agent turn for the incoming message. */
export function makeCodingTaskHandlers(): TaskHandlers {
  return {
    onCall(payload: unknown, ctx: CallCtx) {
      const message = (payload as { message: string }).message;
      // v0.1.101: kick the turn off fire-and-forget and return immediately, so
      // task.call resolves right away and never hits the task.call timeout that was
      // surfacing a scary error bubble in the middle of a turn.
      void runAgentTurn(message, ctx);
    },
  };
}
