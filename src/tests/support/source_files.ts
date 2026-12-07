import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

export const root = fileURLToPath(new URL('../../../', import.meta.url));

function sources(directory: string): string[] {
  return readdirSync(directory).flatMap(name => {
    const path = join(directory, name);
    if (statSync(path).isDirectory()) return name === 'tests' ? [] : sources(path);
    return path.endsWith('.ts') ? [path] : [];
  });
}

export interface SourceFile {
  // Repository-relative path, for example src/domain/entities/rated_title.ts.
  readonly path: string;
  readonly text: string;
  readonly syntax: ts.SourceFile;
}

// The production TypeScript of the plugin and of the repository checks, parsed once.
export const productionSources: readonly SourceFile[] = [...sources(join(root, 'src')), ...sources(join(root, 'scripts'))]
  .map(file => {
    const text = readFileSync(file, 'utf8');
    return { path: relative(root, file), text, syntax: ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true) };
  });

export function sourcesUnder(prefix: string): readonly SourceFile[] {
  return productionSources.filter(source => source.path.startsWith(prefix));
}

// Every node below a root, depth first.
export function descendants(node: ts.Node): ts.Node[] {
  const found: ts.Node[] = [];
  const visit = (child: ts.Node): void => { found.push(child); child.forEachChild(visit); };
  node.forEachChild(visit);
  return found;
}
