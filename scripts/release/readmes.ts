import { mkdirSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { languages, readMessages, screenshots, type Language, type Messages } from './catalog';

const home = 'https://wh1testr1pe.github.io/ratemify/';
const github = 'https://github.com/Wh1teStr1pe/ratemify';
const file = (code: Language) => code === 'en' ? 'README.md' : 'docs/i18n/README.' + code + '.md';

function navigation(code: Language, base: string) {
  return languages.map(lang => lang === code ? '**' + lang.toUpperCase() + '**' :
    '[' + lang.toUpperCase() + '](' + relative(base, file(lang)).split('\\').join('/') + ')').join(' · ');
}

function gallery(m: Messages, root: string, code: Language) {
  const images = screenshots.map(key => '![' + m[key] + '](' + root + 'assets/screenshots/' + code + '/' + key + '.webp)');
  const tables = [0, 2, 4].map(i =>
    '| ' + m[screenshots[i]!] + ' | ' + m[screenshots[i + 1]!] + ' |\n| --- | --- |\n| ' +
    images[i] + ' | ' + images[i + 1] + ' |').join('\n\n');
  return code === 'he' ? '<div dir="ltr">\n\n' + tables + '\n\n</div>' : tables;
}

function block(body: string, type = 'sh') {
  return '```' + type + '\n' + body + '\n```';
}

function developerGuide(m: Messages, root: string) {
  const steps = [
    [m.setup, 'git clone ' + github + '.git\ncd ratemify'],
    [m.commands, 'mise trust\nmise install\nbun install --frozen-lockfile\nbun run playwright install chromium\nprek install'],
    [m.build, 'bun run build'], [m.types, 'bun run typecheck'], [m.tests, 'bun run test'], [m.checks, 'prek run --all-files'],
  ] as const;
  const link = (label: string, path: string) => '[' + label + '](' + root + path + ')';
  const guides = 'docs/architecture/guides/';
  return [
    '## ' + m.development, ...steps.flatMap(([label, code]) => [label, block(code)]),
    link(m.metrics, guides + 'testing.md#local-diagnostics'), block('window.ratemifyMetrics()', 'js'),
    '## ' + m.docs,
    [link(m.security, 'SECURITY.md'), link(m.delivery, 'docs/delivery.md'),
      link(m.rules, 'AGENTS.md') + ' · ' + link(m.hooks, guides + 'tooling.md'),
      link(m.architecture, 'ARCHITECTURE.md') + ' · ' + link(m.cache, guides + 'threading.md'),
      link(m.tv, guides + 'testing.md')].map(entry => '- ' + entry).join('\n'),
    '## ' + m.license, link('MIT', 'LICENSE') + ' · ' + link(m.notices, 'THIRD_PARTY_NOTICES.md'),
  ];
}

function render(code: Language, m: Messages) {
  const root = code === 'en' ? '' : '../../';
  const content = [
    '<h1><img src="' + root + 'assets/brand/wordmark.svg" alt="' + m.brand + '" width="290"></h1>',
    '[![Line coverage](' + home + 'coverage/badge.svg)](' + home + 'coverage/)',
    navigation(code, code === 'en' ? '.' : 'docs/i18n'),
    'Lampa 3.x · Cardify', m.intro, '## ' + m.install,
    '1. ' + m.open + '\n2. ' + m.paste + '\n3. ' + m.sources,
    block(home + 'ratemify.js', 'text'), m.migration,
    '[' + m.installTitle + '](' + home + '?lang=' + code + ') · [Stable](' + github + '/releases/latest) · [' +
      m.changes + '](' + home + 'CHANGELOG.md)',
    '<details>\n<summary>' + m.tryPreview + '</summary>', m.preview, block(home + 'preview/ratemify.js', 'text'),
    m.backup, '</details>', '## ' + m.gallery, gallery(m, root, code),
    '## ' + m.settings, '**' + m.imdb + ' · ' + m.kp + '**', m.controls,
    '**' + m.update + '**', m.refresh, '**' + m.reset + '**', m.clear,
    '## ' + m.trouble, [m.missing, m.different, m.duplicate, m.expiry, m.proxy].map(line => '- ' + line).join('\n'),
    '[' + m.report + '](' + github + '/issues)', ...developerGuide(m, root),
  ].join('\n\n') + '\n';
  return code === 'he' ? '<div dir="rtl">\n\n' + content + '\n</div>\n' : content;
}

const output = process.argv[2]!;
const guides = languages.map(code => ({ name: file(code), text: render(code, readMessages(code)) }));
mkdirSync(join(output, 'docs/i18n'), { recursive: true });
for (const guide of guides) writeFileSync(join(output, guide.name), guide.text);
