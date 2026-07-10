import type { Frame } from './host';

export interface Chat {
  frames: Frame[];
  errors: string[];
  turnEnded: boolean;
  onFrame(f: Frame): void;
  showError(message: string): void;
  reset(): void;
}

export function createChat(): Chat {
  const chat: Chat = {
    frames: [],
    errors: [],
    turnEnded: false,
    onFrame(f) {
      chat.frames.push(f);
      if (f.type === 'agent_finished') chat.turnEnded = true; // the UI ends the turn on this frame
    },
    showError(message) { chat.errors.push(message); },
    reset() { chat.frames = []; chat.errors = []; chat.turnEnded = false; },
  };
  return chat;
}
