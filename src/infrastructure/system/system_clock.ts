import type { Clock } from '../../application/ports/system/clock';

export const systemClock = Object.freeze<Clock>({ now: () => Date.now() });
