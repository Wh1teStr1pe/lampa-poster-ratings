import type { Cancel } from './cancel';

export interface Scheduler {
  // Runs once after the delay unless cancelled first. A refused timer throws a RequestError.
  after(ms: number, run: () => void): Cancel;
}
