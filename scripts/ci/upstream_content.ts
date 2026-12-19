export const cardifyLink = 'extensions.json#Cardify.link';

function parse(text: string): unknown {
  try { return JSON.parse(text); } catch { return null; }
}

function object(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function blobIndex(text: string) {
  const snapshot = parse(text);
  const index = new Map<string, string>();
  if (!object(snapshot) || snapshot.truncated !== false || !Array.isArray(snapshot.tree)) return index;
  const seen = new Set<string>();
  for (const item of snapshot.tree) {
    if (!object(item) || typeof item.path !== 'string') continue;
    if (seen.has(item.path)) {
      index.delete(item.path);
      continue;
    }
    seen.add(item.path);
    if (item.type === 'blob' && (item.mode === '100644' || item.mode === '100755') &&
        typeof item.sha === 'string' && /^[a-f0-9]{40}$/.test(item.sha)) index.set(item.path, item.sha);
  }
  return index;
}

function webAddress(value: unknown): value is string {
  if (typeof value !== 'string' || !/^https?:\/\/[^/\s\\]+\/[^\s\\]+$/i.test(value)) return false;
  try {
    const url = new URL(value);
    return !url.username && !url.password;
  } catch { return false; }
}

// The store groups entries by category. Ignore ordering, descriptions and unrelated plugins.
export function publishedLink(text: string): string | null {
  const catalog = parse(text);
  if (!object(catalog) || catalog.secuses !== true || !Array.isArray(catalog.results)) return null;
  let found: string | null = null;
  for (const group of catalog.results) {
    if (!object(group) || !Array.isArray(group.results)) return null;
    for (const plugin of group.results) {
      if (!object(plugin) || plugin.name !== 'Cardify') continue;
      if (found || !webAddress(plugin.link)) return null;
      found = plugin.link;
    }
  }
  return found;
}
