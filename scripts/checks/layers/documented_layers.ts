export interface BoundaryRule {
  readonly name?: string;
  readonly from?: { readonly path?: string };
}

// The layers of the dependency configuration: the source folder of each boundary rule.
export function layersFromRules(rules: readonly BoundaryRule[]): string[] {
  return rules.flatMap(rule => {
    const folder = rule.name?.startsWith('boundary-') ? /^\^src\/(.+)\/$/.exec(rule.from?.path ?? '')?.[1] : undefined;
    return folder ? [folder] : [];
  });
}

// Paths the guide names in code spans, with brace lists expanded and placeholders dropped.
export function documentedPaths(guide: string): Set<string> {
  const paths = new Set<string>();
  for (const match of guide.matchAll(/`([^`\s]+)`/g)) {
    const span = match[1]!;
    const braces = /\{([^}]+)\}/.exec(span);
    const variants = braces ? (braces[1]!).split(',').map(part => span.replace(braces[0], part)) : [span];
    for (const variant of variants) paths.add(variant.split('/').filter(segment => !/^<[^>]+>$/.test(segment)).join('/').replace(/\/$/, ''));
  }
  return paths;
}

export function undocumentedLayers(layers: readonly string[], guide: string): string[] {
  const documented = documentedPaths(guide);
  return layers.filter(layer => !documented.has(layer));
}
