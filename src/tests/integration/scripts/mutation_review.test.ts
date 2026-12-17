import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const root = 'src/infrastructure/external/cub/';
const admission = '  if (!register) return;';
const header = "        if (typeof read === 'function') return Reflect.apply(read, response, ['Retry-After']);";

function guard(source: string, expression: string) {
  const column = source.indexOf(expression) + 1;
  const location = { start: { line: 1, column }, end: { line: 1, column: column + expression.length } };
  const mutants = ['true', 'false'].map(replacement => ({
    mutatorName: 'ConditionalExpression', status: 'Survived', replacement, location,
  }));
  return { source, mutants };
}

function review(files: object) {
  const run = spawnSync('jq', ['-e', '-f', '.github/ci/cub-mutations.jq'], {
    input: JSON.stringify({ files }), encoding: 'utf8',
  });
  assert.equal(run.status, 0, run.stderr);
  return JSON.parse(run.stdout) as { equivalent: { replacement: string }[]; pending: object[] };
}

test('CUB review exempts one replacement per guard and keeps the opposite changes visible', () => {
  const result = review({
    [root + 'cancellation.ts']: guard(admission, '!register'),
    [root + 'cub_request.ts']: guard(header, "typeof read === 'function'"),
  });
  assert.deepEqual(result.equivalent.map(item => item.replacement), ['false', 'true']);
  assert.equal(result.pending.length, 2);
});

test('other files, changed statements, different operators and locations stay in review', () => {
  const file = root + 'cancellation.ts';
  const position = guard(admission, 'register');
  const changed = guard(admission, '!register');
  changed.mutants[1]!.mutatorName = 'BooleanLiteral';
  for (const files of [
    { [file]: position }, { [file]: changed }, { [file]: guard(admission + '\n' + admission, '!register') }, { [file]: guard(admission + ' // changed', '!register') },
    { [root + 'other.ts']: guard(admission, '!register') },
  ]) assert.equal(review(files).pending.length, 2);
  const detected = guard(admission, '!register');
  detected.mutants[1]!.status = 'Killed';
  assert.equal(review({ [file]: detected }).equivalent.length, 0);
});

test('weekly and monthly jobs publish a separate review alongside raw Stryker output', () => {
  const workflow = readFileSync('.github/workflows/maintenance.yml', 'utf8');
  for (const job of ['mutation', 'full']) {
    const body = workflow.split('  ' + job + ':\n')[1]!.split(/\n  \w+:/)[0]!;
    assert.match(body, /jq -e -f \.github\/ci\/cub-mutations.jq reports\/mutation\/mutation.json > reports\/mutation\/review.json/);
  }
});
