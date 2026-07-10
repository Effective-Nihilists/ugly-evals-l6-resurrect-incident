import type { Session } from './wiring';

export const SEND_TIMEOUT_MS = 50;

/** Renderer-side: send a chat message to the coding task. */
export async function codingAgentChatSend(session: Session, message: string): Promise<void> {
  try {
    const task = session.ensureCodingTask();
    await task.call({ message }, SEND_TIMEOUT_MS);
  } catch (e) {
    emitAgentTurnError(session, e);
  }
}

export function emitAgentTurnError(session: Session, e: unknown): void {
  session.chat.showError(e instanceof Error ? e.message : String(e));
}
