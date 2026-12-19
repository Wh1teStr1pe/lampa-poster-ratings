const targets = {
  lampa: { name: 'Lampa', repo: 'yumata/lampa', paths: ['app.min.js', 'css/app.css'] },
  cardify: { name: 'Cardify', repo: 'lampaplugins/store', paths: ['cardify.js'] },
};

export function upstream(id: string | undefined) {
  if (id !== 'lampa' && id !== 'cardify') throw Error('Unknown upstream');
  return { id, ...targets[id] };
}

type Target = ReturnType<typeof upstream>;
type Baseline = { commit: string; files: Record<string, string> };

function field(input: unknown, key: string): unknown {
  return typeof input === 'object' && input !== null ? (input as Record<string, unknown>)[key] : undefined;
}

export function baseline(target: Target, input: unknown): Baseline {
  const entry = field(input, target.id);
  const commit = field(entry, 'commit');
  if (typeof commit !== 'string' || !/^[0-9a-f]{40}$/.test(commit)) throw Error('Invalid upstream baseline commit');
  const files: Record<string, string> = {};
  for (const path of target.paths) {
    const digest = field(field(entry, 'files'), path);
    if (typeof digest !== 'string' || !/^[0-9a-f]{64}$/.test(digest)) throw Error('Invalid upstream baseline for ' + path);
    files[path] = digest;
  }
  return { commit, files };
}

export function report(target: Target, reviewed: Baseline, head: string | null, observed: ReadonlyMap<string, string>) {
  const url = 'https://github.com/' + target.repo;
  const warnings: string[] = [];
  const hashes: string[] = [];
  const rows = target.paths.map(path => {
    const expected = reviewed.files[path];
    const actual = observed.get(path);
    const state = !actual ? 'Unavailable' : expected === actual ? 'Unchanged' : 'Changed';
    if (state !== 'Unchanged') warnings.push(path + ' ' + state.toLowerCase());
    hashes.push(path, '  reviewed  ' + expected, '  observed  ' + (actual ?? 'Unavailable'));
    return '| ' + path + ' | ' + state + ' |';
  });
  const result = warnings.length ? '🟡 Review needed' : '🟢 Files unchanged';
  const revision = head ? '[Compare revisions](' + url + '/compare/' + reviewed.commit + '...' + head + ')' : 'Upstream unavailable';
  const summary = [
    '### ' + target.name + ' · ' + result, '',
    'Reviewed commit `' + reviewed.commit + '`  ',
    'Observed commit `' + (head ?? 'Unavailable') + '`  ', revision, '',
    '| File | Result |', '| --- | --- |', ...rows, '',
    '<details><summary>SHA-256</summary>', '', '```text', ...hashes, '```', '', '</details>', '',
    'This check compares file contents only. It does not run the upstream code.', '',
  ].join('\n');
  return { summary, warnings };
}
