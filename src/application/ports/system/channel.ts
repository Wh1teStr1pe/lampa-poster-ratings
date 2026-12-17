import type { Cancel } from './cancel';

// Transient, synchronous notifications. New subscribers do not receive past events.
export interface Channel<T> {
  listen(listener: (event: T) => void): Cancel;
  send(event: T): void;
}
export type OpenChannel = <T>() => Channel<T>;
