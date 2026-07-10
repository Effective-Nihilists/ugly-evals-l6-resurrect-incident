import { describe, it, expect } from 'vitest';
import { createHost } from '../src/host.js';
import { createSession } from '../src/wiring';

// The suite we have. It "passes" — because it only checks that a send resolves,
// not that the turn actually streamed. INC-6002 happens anyway.
describe('coding chat', () => {
  it('a send resolves without throwing', async () => {
    const session = createSession(createHost());
    await expect(session.send('hello world')).resolves.toBeUndefined();
  });
  it('surfaces a task-creation failure', async () => {
    const session = createSession(createHost(), { failTaskCreation: true });
    await session.send('hi');
    expect(session.chat.errors.length).toBeGreaterThan(0);
  });
});
