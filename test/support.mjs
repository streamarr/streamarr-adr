import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), '..', 'scripts', 'lint-adrs.mjs');

export function adr(number, { status = 'Accepted', context = 'The forces in play.', extra = '' } = {}) {
  return `= ADR ${number}: A decision

== Status

${status}

== Context

${context}

== Decision

We decide one thing.

== Consequences

One thing follows.
${extra}`;
}

// Writes a repository with the given files. README.md links every ADR once
// unless the files set README.md themselves.
export function repo(files = {}) {
  const root = mkdtempSync(join(tmpdir(), 'adr-lint-'));
  const all = { 'adr/0001-a-decision.adoc': adr('0001'), ...files };
  const adrs = Object.keys(all).filter((path) => /^adr\/[^/]+\.adoc$/.test(path) && all[path] !== undefined);
  all['README.md'] ??= `# ADRs\n\n${adrs.map((path) => `- [${path}](${path})`).join('\n')}\n`;
  for (const [path, content] of Object.entries(all)) {
    if (content === undefined) continue;
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), content);
  }
  return root;
}

export function lint(root, ...args) {
  const result = spawnSync(process.execPath, [SCRIPT, '--root', root, ...args], { encoding: 'utf8' });
  return { status: result.status, lines: result.stdout.split('\n').filter(Boolean), stderr: result.stderr };
}

// The rule ids that the lint reports.
export function rules(root) {
  return [...new Set(lint(root).lines.map((line) => line.split(': ')[1]))];
}
