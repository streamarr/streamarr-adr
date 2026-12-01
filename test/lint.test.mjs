import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'node:test';
import { adr, lint, repo, rules, SCRIPT } from './support.mjs';

const PNG = 'not really a png';
const words = (count) => Array.from({ length: count }, () => 'word').join(' ');

describe('the lint', () => {
  test('passes a repository that follows every rule', () => {
    assert.deepEqual(lint(repo()), { status: 0, lines: [], stderr: '' });
  });

  test('prints path:line: rule: message and exits 1 on a violation', () => {
    const { status, lines } = lint(repo({ 'adr/0001-a-decision.adoc': adr('0001', { context: words(1000) }) }));
    assert.equal(status, 1);
    assert.deepEqual(lines, ['adr/0001-a-decision.adoc:1: words: 1016 words; the limit is 1000']);
  });

  test('exits 2 when it cannot run', () => {
    assert.equal(lint(repo(), '--bogus').status, 2);
    assert.equal(lint('/nonexistent/repository').status, 2);
    const bare = repo({ 'scripts/lint-adrs.mjs': readFileSync(SCRIPT, 'utf8') });
    assert.equal(spawnSync(process.execPath, [join(bare, 'scripts', 'lint-adrs.mjs')]).status, 2);
  });

  test('explains the rules and the threat model in --help', () => {
    const { status, lines } = lint(repo(), '--help');
    assert.equal(status, 0);
    for (const text of ['Threat model', 'words', 'sections', 'status', 'diagrams', 'numbering', 'catalog', 'links', 'render', 'forbidden']) {
      assert.ok(lines.some((line) => line.includes(text)), text);
    }
  });
});

describe('words', () => {
  test('passes 1,000 words and fails 1,001', () => {
    // The fixture holds 16 words outside the Context paragraph.
    assert.deepEqual(rules(repo({ 'adr/0001-a-decision.adoc': adr('0001', { context: words(984) }) })), []);
    assert.deepEqual(rules(repo({ 'adr/0001-a-decision.adoc': adr('0001', { context: words(985) }) })), ['words']);
  });
});

describe('sections', () => {
  test('passes the optional sections in the template order', () => {
    const extra = '\n== Rejected Alternatives\n\n* Another way.\n\n== References\n\n* A note.\n';
    assert.deepEqual(rules(repo({ 'adr/0001-a-decision.adoc': adr('0001', { extra }) })), []);
  });

  test('fails a section outside the template, a repeat, a wrong order and a missing section', () => {
    for (const extra of ['\n== Evidence\n\nNumbers.\n', '\n== Context\n\nAgain.\n', '\n== References\n\n* A.\n\n== Rejected Alternatives\n\n* B.\n']) {
      assert.deepEqual(rules(repo({ 'adr/0001-a-decision.adoc': adr('0001', { extra }) })), ['sections'], extra);
    }
    const missing = adr('0001').replace('== Consequences\n\nOne thing follows.\n', '');
    assert.deepEqual(rules(repo({ 'adr/0001-a-decision.adoc': missing })), ['sections']);
    const preamble = adr('0001').replace('== Status', 'NOTE: Amended later.\n\n== Status');
    assert.deepEqual(rules(repo({ 'adr/0001-a-decision.adoc': preamble })), ['sections']);
  });
});

describe('status', () => {
  test('passes Proposed and a Superseded by link to an ADR', () => {
    assert.deepEqual(rules(repo({ 'adr/0001-a-decision.adoc': adr('0001', { status: 'Proposed' }) })), []);
    const superseded = adr('0001', { status: 'Superseded by link:0002-a-decision.adoc[ADR 0002]' });
    assert.deepEqual(rules(repo({ 'adr/0001-a-decision.adoc': superseded, 'adr/0002-a-decision.adoc': adr('0002') })), []);
  });

  test('fails another word, a NOTE, a second paragraph and a subsection', () => {
    for (const status of ['Done', 'Accepted\n\nNOTE: Amended later.', 'Accepted\n\nAmended later.', 'Accepted\n\n=== History\n\nOld.']) {
      assert.deepEqual(rules(repo({ 'adr/0001-a-decision.adoc': adr('0001', { status }) })), ['status'], status);
    }
  });
});

describe('diagrams', () => {
  const diagram = (name) => ({ [`adr/diagrams/${name}.png`]: PNG, [`adr/diagrams/${name}.excalidraw`]: '{}' });
  const withImages = (...names) => adr('0001', { extra: names.map((name) => `\nimage::${name}[A diagram]\n`).join('') });

  test('passes two .png diagrams with their .excalidraw sources', () => {
    const files = { ...diagram('one'), ...diagram('two') };
    assert.deepEqual(rules(repo({ ...files, 'adr/0001-a-decision.adoc': withImages('diagrams/one.png', 'diagrams/two.png') })), []);
  });

  test('fails a third image, a missing source and an image outside adr/diagrams/', () => {
    const files = { ...diagram('one'), ...diagram('two'), ...diagram('three') };
    const three = withImages('diagrams/one.png', 'diagrams/two.png', 'diagrams/three.png');
    assert.deepEqual(rules(repo({ ...files, 'adr/0001-a-decision.adoc': three })), ['diagrams']);
    const noSource = { 'adr/diagrams/one.png': PNG, 'adr/0001-a-decision.adoc': withImages('diagrams/one.png') };
    assert.deepEqual(rules(repo(noSource)), ['diagrams']);
    const elsewhere = { 'adr/one.png': PNG, 'adr/one.excalidraw': '{}', 'adr/0001-a-decision.adoc': withImages('one.png') };
    assert.deepEqual(rules(repo(elsewhere)), ['diagrams']);
  });
});

describe('numbering', () => {
  test('fails a file name, a title number and a shared number', () => {
    assert.deepEqual(rules(repo({ 'adr/0002_Bad_Name.adoc': adr('0002') })), ['numbering']);
    assert.deepEqual(rules(repo({ 'adr/0002-a-decision.adoc': adr('0003') })), ['numbering']);
    assert.deepEqual(rules(repo({ 'adr/0001-another-decision.adoc': adr('0001') })), ['numbering']);
  });
});

describe('catalog', () => {
  test('fails an ADR the README leaves out or links twice, and a link to a missing file', () => {
    const link = '- [ADR 0001](adr/0001-a-decision.adoc)\n';
    assert.deepEqual(rules(repo({ 'README.md': '# ADRs\n' })), ['catalog']);
    assert.deepEqual(rules(repo({ 'README.md': link + link })), ['catalog']);
    const missing = `${link}- [ADR 0002](adr/0002-gone.adoc)\n`;
    assert.deepEqual(rules(repo({ 'README.md': missing })), ['links']);
  });
});

describe('links', () => {
  const linking = (context) => ({ 'adr/0001-a-decision.adoc': adr('0001', { context }), 'adr/0002-a-decision.adoc': adr('0002') });

  test('passes links and anchors that resolve', () => {
    const context = 'See xref:0002-a-decision.adoc#_decision[ADR 0002], <<_context>> and link:0002-a-decision.adoc[ADR 0002].';
    assert.deepEqual(rules(repo(linking(context))), []);
    assert.deepEqual(rules(repo({ 'CONTEXT.md': '[ADR](adr/0001-a-decision.adoc#_status)\n' })), []);
  });

  test('fails a missing file, a missing anchor in another ADR and a missing own anchor', () => {
    for (const context of ['See link:0003-gone.adoc[ADR 0003].', 'See xref:0002-a-decision.adoc#nowhere[ADR 0002].', 'See <<nowhere>>.', 'See link:100%-sure.adoc[x].']) {
      assert.deepEqual(rules(repo(linking(context))), ['links'], context);
    }
  });

  test('fails a README.md or CONTEXT.md link into adr/ that does not resolve', () => {
    assert.deepEqual(rules(repo({ 'CONTEXT.md': '[ADR](adr/0001-a-decision.adoc#nowhere)\n' })), ['links']);
  });

  test('checks a link whose text wraps onto the next line', () => {
    assert.deepEqual(rules(repo({ 'README.md': '- [ADR\n  0001](adr/0001-a-decision.adoc)\n' })), []);
    assert.deepEqual(rules(repo({ 'CONTEXT.md': '[ADR\ndecision](adr/9999-gone.adoc)\n' })), ['links']);
  });

  test('fails an anchor on a file the lint cannot read anchors from', () => {
    assert.deepEqual(rules(repo({ ...linking('See link:../CONTEXT.md#a-term[the glossary].'), 'CONTEXT.md': '# Glossary\n' })), ['links']);
    assert.deepEqual(rules(repo({ ...linking('See link:../CONTEXT.md[the glossary].'), 'CONTEXT.md': '# Glossary\n' })), []);
  });
});

describe('render', () => {
  test('fails an Asciidoctor warning', () => {
    const extra = '\n==== Too deep\n\nText.\n';
    assert.deepEqual(rules(repo({ 'adr/0001-a-decision.adoc': adr('0001', { extra }) })), ['render']);
  });
});

describe('forbidden', () => {
  test('fails include, conditionals and raw passthrough', () => {
    const constructs = ['include::other.adoc[]', 'ifdef::env-github[]\nText.\nendif::[]', '++++\n<p>Raw.</p>\n++++', 'pass:[<b>raw</b>]', 'Some +++<b>raw</b>+++ text.'];
    for (const construct of constructs) {
      const found = rules(repo({ 'adr/0001-a-decision.adoc': adr('0001', { extra: `\n${construct}\n` }) }));
      assert.ok(found.includes('forbidden'), construct);
    }
  });

  test('passes a comment that mentions include::', () => {
    assert.deepEqual(rules(repo({ 'adr/0001-a-decision.adoc': adr('0001', { extra: '\n// include::x.adoc[]\n' }) })), []);
  });
});

describe('the skip list', () => {
  const failing = adr('0001', { status: 'Accepted\n\nNOTE: Amended.' });

  test('skips the per-ADR rules for a listed ADR', () => {
    const files = { 'adr/0001-a-decision.adoc': failing, 'scripts/adr-lint-skip.txt': '# Not yet rewritten.\nadr/0001-a-decision.adoc\n' };
    assert.deepEqual(lint(repo(files)).status, 0);
  });

  test('still checks the catalog for a listed ADR', () => {
    const files = { 'adr/0001-a-decision.adoc': failing, 'README.md': '# ADRs\n', 'scripts/adr-lint-skip.txt': 'adr/0001-a-decision.adoc\n' };
    assert.deepEqual(rules(repo(files)), ['catalog']);
  });

  test('fails a listed ADR that passes every rule', () => {
    const { lines } = lint(repo({ 'scripts/adr-lint-skip.txt': '# Header.\nadr/0001-a-decision.adoc\n' }));
    assert.deepEqual(lines, ['scripts/adr-lint-skip.txt:2: skip: adr/0001-a-decision.adoc passes every rule; remove it from the skip list']);
  });

  test('fails a listed path that does not exist', () => {
    assert.deepEqual(rules(repo({ 'scripts/adr-lint-skip.txt': 'adr/0009-gone.adoc\n' })), ['skip']);
  });
});
