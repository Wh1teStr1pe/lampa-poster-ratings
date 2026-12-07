import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { LampaHost } from '../../../presentation/lampa/host/lampa_host';
import { lampaCubConnection } from '../../../presentation/lampa/host/lampa_cub_connection';

const host = (manifest: unknown, key: () => unknown) =>
  ({ Manifest: manifest, TMDB: { key }, Storage: { field: () => 'en' } }) as unknown as LampaHost;

test('the CUB connection reads the domain and API key Lampa provides', () => {
  const connection = lampaCubConnection(host({ cub_domain: 'cub.example' }, () => 'secret'));
  assert.deepEqual([connection.domain(), connection.apiKey()], ['cub.example', 'secret']);
});

test('a domain or API key that is not a string counts as missing', () => {
  const connection = lampaCubConnection(host({ cub_domain: 42 }, () => ({ key: 'object' })));
  assert.deepEqual([connection.domain(), connection.apiKey()], ['', '']);
});
