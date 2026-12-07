import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { LampaHost } from '../../../presentation/lampa/host/lampa_host';
import { registerSettings } from '../../../presentation/lampa/settings/settings_screen';

type Param = Parameters<LampaHost['SettingsApi']['addParam']>[0];

const settingsHost = (stored: Record<string, unknown>, noty?: string[]) => {
  const params: Param[] = [];
  const host = {
    SettingsApi: { addComponent: () => undefined, addParam: (param: Param) => { params.push(param); } },
    Storage: { field: (key: string) => stored[key] },
    ...(noty ? { Noty: { show: (message: string) => { noty.push(message); } } } : {}),
  };
  return { host, params };
};

test('the settings are toggles named after the plugin and on by default', () => {
  const { host, params } = settingsHost({});
  registerSettings(host, () => undefined, async () => undefined);
  assert.deepEqual(params.map(({ param }) => param), [
    { name: 'poster_ratings_imdb', type: 'trigger', default: true },
    { name: 'poster_ratings_kp', type: 'trigger', default: true },
    { name: 'poster_ratings_enrich', type: 'trigger', default: true },
    { name: 'poster_ratings_clear', type: 'button' },
  ]);
  assert.deepEqual(params.slice(0, 3).map(({ field }) => field.name), ['Show IMDb', 'Show Kinopoisk', 'Fetch and refresh ratings through CUB']);
});

test('a setting stored as false or "false" turns its source off, anything else leaves it on', () => {
  const { host } = settingsHost({ poster_ratings_imdb: false, poster_ratings_kp: 'false', poster_ratings_enrich: 'true', imdb: true });
  const preferences = registerSettings(host, () => undefined, async () => undefined);
  assert.deepEqual(preferences(), { imdb: false, kp: false, enrich: true });
});

test('a setting that is not stored counts as on', () => {
  const { host } = settingsHost({ imdb: false, kp: 'false', enrich: false });
  assert.deepEqual(registerSettings(host, () => undefined, async () => undefined)(), { imdb: true, kp: true, enrich: true });
});

test('a toggle reports the change after Lampa has stored the new value', async () => {
  const { host, params } = settingsHost({});
  let changes = 0;
  registerSettings(host, () => { changes += 1; }, async () => undefined);
  params[0]?.onChange();
  assert.equal(changes, 0);
  await new Promise(resolve => setTimeout(resolve, 0));
  assert.equal(changes, 1);
});

test('clearing the cache that fails tells the user, and a clear that works says nothing', async () => {
  const messages: string[] = [];
  const { host, params } = settingsHost({}, messages);
  let fail = false;
  registerSettings(host, () => undefined, () => fail ? Promise.reject(new Error('blocked')) : Promise.resolve());
  params[3]?.onChange();
  await new Promise(resolve => setTimeout(resolve, 0));
  assert.deepEqual(messages, []);
  fail = true;
  params[3]?.onChange();
  await new Promise(resolve => setTimeout(resolve, 0));
  assert.deepEqual(messages, ['Could not clear cached ratings.']);
});
