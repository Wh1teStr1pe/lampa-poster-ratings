import { checkAdmission } from './cancellation';
import { RatingsSourceError, type RegisterCancellation } from '../../../application/ports/external/ratings_source';
import { deadlineMs, DirectUnavailable, type CubTransport } from './cub_transport';
import { Throttled } from './retry_after';
import { sourcePause } from './source_pause';

interface TransportOptions {
  readonly direct: CubTransport | undefined;
  readonly native: CubTransport;
  readonly useHost: () => boolean;
  readonly attempt?: (route: 'direct' | 'native') => void;
  readonly fallback: () => void;
  readonly rateLimited?: () => void;
  readonly probe?: (kind: 'source' | 'route') => void;
}

// Direct connectivity and service throttling are independent. Changing route
// never bypasses a server pause or overrides a user's active proxy.
export function automaticTransport(options: TransportOptions): CubTransport {
  const request = sourcePause(
    () => options.rateLimited?.(),
    () => options.probe?.('source')
  );
  let blockedUntil = 0,
    failures = 0,
    probing = false,
    settingsUnavailable = false;
  function hostRoute() {
    try {
      const host = options.useHost();
      settingsUnavailable = false;
      return host;
    } catch {
      if (!settingsUnavailable) options.fallback();
      settingsUnavailable = true;
      return true;
    }
  }
  function host(url: string, register: RegisterCancellation | undefined, budget?: number) {
    checkAdmission(register);
    options.attempt?.('native');
    return options.native(url, undefined, budget);
  }
  const attempt: CubTransport = (url, onCancel) =>
    request(async handoff => {
      if (!options.direct || hostRoute() || probing || blockedUntil > Date.now()) return host(url, onCancel);
      const testing = blockedUntil !== 0;
      if (testing) {
        probing = true;
        options.probe?.('route');
      }
      options.attempt?.('direct');
      const started = Date.now();
      try {
        const result = await options.direct(url, onCancel);
        if (testing) {
          blockedUntil = 0;
          failures = 0;
        }
        return result;
      } catch (error) {
        if (!(error instanceof DirectUnavailable)) throw error;
        if (!blockedUntil || testing) {
          blockedUntil = Date.now() + Math.min(300_000, 30_000 * 2 ** Math.min(failures++, 4));
          options.fallback();
        }
        return handoff(() => {
          const remaining = deadlineMs - Math.max(0, Date.now() - started);
          if (remaining <= 0) throw new RatingsSourceError('timeout');
          return host(url, onCancel, remaining);
        });
      } finally {
        if (testing) probing = false;
      }
    }, onCancel);
  // The shared operation owns the wait. Only an observed operation with
  // a cancellation handle can stay alive for one recovery attempt.
  return async (url, onCancel) => {
    try {
      return await attempt(url, onCancel);
    } catch (error) {
      if (!(error instanceof Throttled) || !onCancel) throw error;
      return attempt(url, onCancel);
    }
  };
}
