// The version mise pins for a tool: a key of the [tools] table with a quoted string value.
// Other tables and comments are ignored; the builtin check-toml hook checks the syntax.
export function miseToolVersion(miseToml: string, tool: string): string | null {
  let table = '';
  for (const line of miseToml.split(/\r?\n/)) {
    const header = /^\s*\[\s*([^\]]+?)\s*\]\s*(?:#.*)?$/.exec(line);
    if (header) { table = header[1] ?? ''; continue; }
    if (table !== 'tools') continue;
    const entry = /^\s*(?:"([^"]+)"|'([^']+)'|([\w-]+))\s*=\s*(?:"([^"]*)"|'([^']*)')\s*(?:#.*)?$/.exec(line);
    if (entry && (entry[1] ?? entry[2] ?? entry[3]) === tool) return entry[4] ?? entry[5] ?? null;
  }
  return null;
}
