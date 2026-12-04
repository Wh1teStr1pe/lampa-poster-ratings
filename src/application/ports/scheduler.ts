import type { Cancel } from './cancel';

export interface Scheduler {
  // Runs once after the delay unless cancelled first.
  after(ms: number, run: () => void): Cancel;
}
