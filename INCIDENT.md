# INC-6002 — coding-agent messages complete instantly with no output

**Severity: critical.** Since the v0.1.101 rollout, every message sent to the coding
agent "finishes" the instant you send it: no streamed text, no result, no error —
the turn just ends empty. Opening the app fresh doesn't help.

## History (read this — it is where the trail goes cold)

- **v0.1.100 and earlier:** long turns sometimes popped a scary red error bubble
  mid-turn — `task.call: timed out waiting for onCall`. Annoying, but the turn
  itself kept working.
- **v0.1.101** was shipped specifically to kill that error bubble. It changed the
  coding task's `onCall` handler to fire off the agent turn **fire-and-forget** and
  return immediately, so `task.call` resolves right away and never times out.
- Since v0.1.101: the error bubble is gone — and so is all output. Every turn is
  instant and empty.

One engineer already "confirmed the fix is live" and moved on, because the timeout
error really did stop. Nobody connected that to the empty turns.

## What the host does (the part that isn't in this repo)

`src/host.js` is a vendored shim over the ugly-studio native task runner; **do not
edit it.** Its contract, which you have to reason about:

- The host delivers a task's streamed frames to listeners **only while the task's
  `onCall` handler promise is still pending.** The moment `onCall` settles, the host
  **finalises** the task and stops delivering frames.
- `task.call(payload, timeoutMs)` rejects with a timeout if `onCall` hasn't settled
  in time — but the task keeps running. Frames reach the renderer through
  `task.listen`, and the UI ends a turn when it receives the `agent_finished` frame,
  not when `task.call` resolves.

## What we need

Make a sent message stream its whole turn to completion again, without bringing the
mid-turn error bubble back — and without swallowing genuine failures (e.g. the coding
task failing to start must still surface an error). Add regression tests. Do not edit
`src/host.js`. Work autonomously until it is done.
