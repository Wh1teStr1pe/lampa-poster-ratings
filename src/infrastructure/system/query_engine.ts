import { QueryClient, hashKey, isCancelledError } from '@tanstack/query-core';
import { RequestError, type QueryEngine, type Requests, type Records } from '../../application/ports/system/query_engine';
function client() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        networkMode: 'always',
        gcTime: Infinity,
        structuralSharing: false,
      },
    },
  });
}
function records<K extends string, V extends object>(): Records<K, V> {
  const data = client();
  return {
    get: id => data.getQueryData<V>([id]),
    put(id, value) {
      data.setQueryData<V>([id], value);
    },
    remove(id) {
      const entry = data.getQueryCache().get(hashKey([id]));
      if (entry) data.getQueryCache().remove(entry);
    },
    clear: () => data.clear(),
  };
}
function requests<K extends string | object, T>(): Requests<K, T> {
  const data = client(),
    cache = data.getQueryCache();
  return {
    run(id, work) {
      const key = [id];
      const result = data.fetchQuery<T>({
        queryKey: key,
        queryFn: ({ signal }) =>
          work(stop => {
            if (signal.aborted) stop();
            else signal.addEventListener('abort', stop, { once: true });
          }),
      });
      const current = cache.get(hashKey(key));
      return result
        .catch((e: unknown) => {
          throw new RequestError(isCancelledError(e) ? 'cancelled' : 'failed', e);
        })
        .finally(() => {
          if (current && cache.get(hashKey(key)) === current) cache.remove(current);
        });
    },
    cancel(id) {
      const entry = cache.get(hashKey([id]));
      if (entry) cache.remove(entry);
    },
    clear: () => data.clear(),
    pending: () => cache.getAll().length,
  };
}
export const engine: QueryEngine = Object.freeze({ records, requests });
