import type { Host, Task } from './host';
import { createChat, type Chat } from './chat';
import { makeCodingTaskHandlers } from './codingTask';

export interface Session {
  chat: Chat;
  ensureCodingTask(): Task;
  send(message: string): Promise<void>;
}

export interface SessionOpts { failTaskCreation?: boolean }

export function createSession(host: Host, opts: SessionOpts = {}): Session {
  const chat = createChat();
  let task: Task | null = null;
  const session: Session = {
    chat,
    ensureCodingTask() {
      if (opts.failTaskCreation) throw new Error('failed to start coding task: exited');
      if (!task) {
        task = host.runTask(makeCodingTaskHandlers());
        task.listen((f) => chat.onFrame(f));
      }
      return task;
    },
    async send(message: string) {
      const { codingAgentChatSend } = await import('./useSocket');
      await codingAgentChatSend(session, message);
    },
  };
  return session;
}
