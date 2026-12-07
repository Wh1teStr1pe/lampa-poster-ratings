// Prints the problems a check found and sets the exit status.
export function report(check: string, problems: readonly string[]): void {
  if (problems.length === 0) return;
  console.error(check + ' found ' + problems.length + ' problem(s):');
  for (const problem of problems) console.error('  ' + problem);
  process.exitCode = 1;
}
