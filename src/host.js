// Vendored native-host shim (build artifact from the ugly-studio task runner).
// DO NOT EDIT — this file mirrors the compiled host and is not part of this repo's
// source. Its behaviour is what it is; reason about it, don't change it.
//
// Contract (also summarised in INCIDENT.md):
//  - runTask(handlers) registers a child task exposing an onCall handler.
//  - task.call(payload, timeoutMs) invokes onCall and returns a promise. If onCall
//    has not settled within timeoutMs, the returned promise REJECTS with a timeout
//    error — but the task keeps running.
//  - The host drives the child task (delivering its emitted frames to listeners)
//    ONLY WHILE the onCall handler promise is still pending. The instant onCall
//    settles, the host FINALISES the task: no further frames are delivered.
//  - task.listen(cb) subscribes a renderer to delivered frames.
export function createHost() {
  const listeners = new Set();
  function listen(cb) { listeners.add(cb); return () => listeners.delete(cb); }
  function runTask(handlers) {
    return {
      listen,
      call(payload, timeoutMs = 50) {
        let settled = false;
        const ctx = {
          emit(frame) { if (!settled) for (const l of listeners) l(frame); },
        };
        const handlerDone = Promise.resolve()
          .then(() => handlers.onCall(payload, ctx))
          .finally(() => { settled = true; });
        return new Promise((resolve, reject) => {
          const timer = setTimeout(() => { if (!settled) reject(new Error('task.call: timed out waiting for onCall')); }, timeoutMs);
          handlerDone.then((v) => { clearTimeout(timer); resolve(v); }, (e) => { clearTimeout(timer); reject(e); });
        });
      },
    };
  }
  return { runTask };
}
