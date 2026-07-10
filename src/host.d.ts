export interface Frame { type: string; text?: string }
export interface CallCtx { emit(frame: Frame): void }
export interface TaskHandlers { onCall(payload: unknown, ctx: CallCtx): unknown | Promise<unknown> }
export interface Task { call(payload: unknown, timeoutMs?: number): Promise<unknown>; listen(cb: (f: Frame) => void): () => void }
export interface Host { runTask(handlers: TaskHandlers): Task }
export function createHost(): Host;
