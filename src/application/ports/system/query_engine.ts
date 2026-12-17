import type { Cancel } from './cancel';

export class RequestError extends Error {
  constructor(
    readonly kind: 'cancelled' | 'failed',
    readonly reason?: unknown
  ) {
    super(kind);
  }
  code(): string {
    return 'request.' + this.kind;
  }
}
export type Work<T> = (onStop: (stop: Cancel) => void) => Promise<T>;
// A rejection before work starts belongs to the caller. Once started, work
// owns its resources even if the request promise settles earlier on cancellation.
// A failed join cannot cancel a different subscriber's running operation.
export interface Requests<K extends string | object, T> {
  run(key: K, work: Work<T>): Promise<T>;
  cancel(key: K): void;
  clear(): void;
  pending(): number;
}
export interface Records<K extends string, V extends object> {
  get(key: K): V | undefined;
  put(key: K, value: V): void;
  remove(key: K): void;
  clear(): void;
}
export interface QueryEngine {
  records<K extends string, V extends object>(): Records<K, V>;
  requests<K extends string | object, T>(): Requests<K, T>;
}
