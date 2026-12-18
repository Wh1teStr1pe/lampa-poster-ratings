import type { CoverageSummaryData } from 'istanbul-lib-coverage';

type Counts = Readonly<{ covered: number; total: number }>;
type Summary = Readonly<Record<keyof CoverageSummaryData, Counts>>;
type Scope = 'plugin' | 'tools';

function percent({ covered, total }: Counts) {
  return Math.floor(covered * 10000 / total) / 100 + '%';
}

function cell(counts: Counts) {
  return counts.total ? percent(counts) + ' (' + counts.covered + '/' + counts.total + ')' : '—';
}

function badge(value: string) {
  const labelWidth = 61;
  const valueWidth = value.length > 4 ? 55 : 43;
  const width = labelWidth + valueWidth;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="20" role="img" aria-label="Line coverage: ${value}">
<rect width="${width}" height="20" rx="4" fill="#343942"/>
<path d="M${labelWidth} 0h${valueWidth - 4}q4 0 4 4v12q0 4-4 4H${labelWidth}z" fill="${value === '100%' ? '#147447' : '#9a4700'}"/>
<g fill="white" font-family="Verdana, sans-serif" font-size="11" text-anchor="middle">
<text x="${labelWidth / 2}" y="14">coverage</text><text x="${labelWidth + valueWidth / 2}" y="14">${value}</text></g></svg>\n`;
}

export function overview(scopes: Readonly<Record<Scope, Summary>>) {
  const { plugin, tools } = scopes;
  const lines = { covered: plugin.lines.covered + tools.lines.covered, total: plugin.lines.total + tools.lines.total };
  const labels = ['Lines', 'Statements', 'Functions', 'Branches'];
  const rows = (['plugin', 'tools'] as const).map(key => {
    const { lines, statements, functions, branches } = scopes[key];
    return { key, name: key === 'plugin' ? 'Plugin' : 'Tools', values: [lines, statements, functions, branches].map(cell) };
  });
  const markdown = ['## Test coverage', '', '| Scope | ' + labels.join(' | ') + ' |',
    '| --- | --- | --- | --- | --- |',
    ...rows.map(row => '| ' + row.name + ' | ' + row.values.join(' | ') + ' |'), ''].join('\n');
  const html = `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Test coverage · Ratemify</title>
<style>
:root{color-scheme:light dark;font:100%/1.5 system-ui}body{max-width:44rem;margin:6vh auto;padding:0 1rem}
h1{font-size:clamp(1.5rem,5vw,2.25rem);letter-spacing:-.04em}a{color:inherit;text-underline-offset:.2em}
section{padding:1rem 0;border-top:1px solid #8888}h2{font-size:1.2rem;margin:0}
dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(9.5rem,100%),1fr));gap:1rem}
dd{font-variant-numeric:tabular-nums;margin:0;font-weight:600}dt{font-size:.875rem}
</style><main><h1>Ratemify · Test coverage</h1>
<p>Combined line coverage <strong>${cell(lines)}</strong></p>
${rows.map(row => `<section><h2><a href="${row.key}/">${row.name} report</a></h2>
<dl>${row.values.map((value, i) => '<div><dt>' + labels[i] + '</dt><dd>' + value + '</dd></div>').join('')}</dl></section>`).join('\n')}
</main></html>\n`;
  return { markdown, html, svg: badge(percent(lines)) };
}
