#!/usr/bin/env node
// Checks the ADRs in adr/ against the rules in AGENTS.md. Run with --help.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const WORD_LIMIT = 1000;
const MAX_DIAGRAMS = 2;
const SECTIONS = ['Status', 'Context', 'Decision', 'Consequences', 'Rejected Alternatives', 'References'];
const REQUIRED_SECTIONS = SECTIONS.slice(0, 4);
const SKIP_LIST = 'scripts/adr-lint-skip.txt';
const ADR_NAME = /^(\d{4})-[a-z0-9]+(?:-[a-z0-9]+)*\.adoc$/;
const STATUS = /^(?:Proposed|Accepted|Superseded by (?:link|xref):(\d{4})-[a-z0-9-]+\.adoc\[ADR (\d{4})\]\.?)$/;
const EXTERNAL = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i;
const FORBIDDEN = [
  [/^include::/, 'include:: pulls text from another file'],
  [/^(?:ifdef|ifndef|ifeval|endif)::/, 'preprocessor conditionals show text to some renderers only'],
  [/^\+{4}\s*$/, 'a ++++ block passes raw HTML through'],
  [/\bpass:[a-z,]*\[/, 'pass:[] passes raw text through'],
  [/(?<!\+)\+{3}(?!\+)/, '+++ passes raw text through'],
];

const HELP = `Usage: node scripts/lint-adrs.mjs [--root <dir>]

Checks every .adoc file in adr/ except adr/template.adoc. Prints one line per
violation as "path:line: rule: message", without the line when it is unknown.
Exits 0 when nothing is wrong, 1 on any violation, and 2 when the lint cannot run.

Threat model: the lint catches honest mistakes by agents acting in good faith.
A human reviews every pull request. Deliberate disguise, such as HTML entities,
raw HTML, attribute tricks or text moved around to dodge the count, is out of
scope. Rare constructs that are hard to check fail outright instead of being parsed.

Rules:
  words      An ADR has at most ${WORD_LIMIT} counted words. Counted words are the words
             a reader sees in the rendered HTML: title, headings, paragraphs,
             lists, tables, admonitions, block titles, code blocks and link text.
             Comments, attribute entries, URLs, link targets, image alt text, and
             block and anchor metadata do not count. A hyphenated word counts once.
  sections   Level-1 sections are Status, Context, Decision and Consequences, in
             that order, then optionally Rejected Alternatives and References, in
             that order. Each appears at most once.
  status     The Status section holds one paragraph: "Proposed", "Accepted", or
             "Superseded by link:NNNN-title.adoc[ADR NNNN]". Nothing else: no
             NOTE, no second paragraph, no subsection.
  diagrams   An ADR has at most ${MAX_DIAGRAMS} images. Each image is a .png in adr/diagrams/
             with an .excalidraw source of the same base name beside it.
  numbering  Each ADR file is named NNNN-kebab-title.adoc, its title starts with
             "= ADR NNNN:" with the same number, and no two ADRs share a number.
  catalog    README.md links each ADR exactly once, as [text](adr/NNNN-title.adoc).
  links      Relative link:, xref: and <<>> targets in an ADR resolve to a file,
             and an #anchor to an id in the rendered .adoc target. An #anchor on
             any other file fails. Links written as [text](adr/...) in README.md
             and CONTEXT.md resolve the same way. The lint reads no other
             Markdown link form and never fetches external URLs.
  render     Asciidoctor.js renders the ADR without a warning or an error.
  forbidden  include::, ifdef/ifndef/ifeval/endif, ++++ blocks, pass:[] and +++
             fail outright.
  skip       ${SKIP_LIST} lists ADRs not yet rewritten. A listed ADR skips the
             per-ADR rules but still counts for numbering and catalog. A listed
             path that does not exist fails. A listed ADR that passes every rule
             fails, so that the list shrinks. Never add an ADR to make a PR pass.

Options:
  --root <dir>  The repository to check. Defaults to this script's repository.
  -h, --help    Shows this help.
`;

class UsageError extends Error {}

// Loaded here so that a missing `npm ci` exits 2, not 1.
const asciidoctor = await import('@asciidoctor/core').then(
  (module) => module.default(),
  (error) => {
    console.error(`lint-adrs: cannot load @asciidoctor/core; run npm ci (${error.message})`);
    process.exit(2);
  },
);
const renders = new Map();

// Renders an ADR once, the way a reader sees it, and keeps what the rules need.
function render(file) {
  if (renders.has(file)) return renders.get(file);
  const logger = asciidoctor.MemoryLogger.create();
  asciidoctor.LoggerManager.setLogger(logger);
  const doc = asciidoctor.loadFile(file, {
    safe: 'secure',
    standalone: true,
    sourcemap: true,
    // Cross-document xrefs keep their .adoc target, and a table of contents
    // would count every heading twice.
    attributes: { outfilesuffix: '.adoc', 'toc!': '', nofooter: '', linkcss: '', 'stylesheet!': '' },
  });
  const page = doc.convert();
  const html = page.slice(page.indexOf('<body'), page.lastIndexOf('</body>'));
  const result = {
    doc,
    html,
    source: readFileSync(file, 'utf8').split('\n'),
    ids: new Set([...html.matchAll(/\sid="([^"]*)"/g)].map((match) => decode(match[1]))),
    messages: logger.getMessages(),
  };
  renders.set(file, result);
  return result;
}

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

function decode(text) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (entity, name) => {
    if (name[0] !== '#') return ENTITIES[name.toLowerCase()] ?? entity;
    const code = name[1] === 'x' || name[1] === 'X' ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10);
    return String.fromCodePoint(code);
  });
}

const INLINE_TAG = /<\/?(?:a|abbr|b|code|del|em|i|ins|kbd|mark|small|span|strong|sub|sup|s|u|var)\b[^>]*>/gi;

function countWords(html) {
  const text = decode(html.replace(/<!--[\s\S]*?-->/g, ' ').replace(INLINE_TAG, '').replace(/<[^>]*>/g, ' '));
  return text
    // Asciidoctor renders a double hyphen as an em dash and a zero-width space.
    .split(/[\s\u200b\u2013\u2014]+/u)
    .filter((token) => /[\p{L}\p{N}]/u.test(token) && !/^\W*[a-z][a-z0-9+.-]*:\/\//i.test(token)).length;
}

export function wordCount(file) {
  return countWords(render(file).html);
}

function plain(html) {
  return decode(html.replace(/<[^>]*>/g, '')).trim();
}

function lineOf(source, needle) {
  const index = source.findIndex((line) => !line.startsWith('//') && line.includes(needle));
  return index < 0 ? undefined : index + 1;
}

// Returns why a relative target does not resolve from a directory, or nothing.
function unresolved(fromDirectory, target, ownIds) {
  const hash = target.indexOf('#');
  let path, anchor;
  try {
    path = decodeURIComponent(hash < 0 ? target : target.slice(0, hash));
    anchor = hash < 0 ? '' : decodeURIComponent(target.slice(hash + 1));
  } catch {
    return `${target} is not a valid link target`;
  }
  if (path === '') return anchor === '' || ownIds.has(anchor) ? undefined : `#${anchor} is not an anchor in this file`;
  const file = resolve(fromDirectory, path);
  if (!existsSync(file)) return `${path} does not exist`;
  if (anchor === '') return undefined;
  if (extname(file) !== '.adoc') return `the lint reads anchors in .adoc files only; link ${path} without #${anchor}`;
  return render(file).ids.has(anchor) ? undefined : `${path} has no anchor #${anchor}`;
}

// Per-ADR rules. Each reports through report(line, rule, message).

function checkForbidden({ adr, report }) {
  adr.source.forEach((line, index) => {
    if (line.startsWith('//')) return;
    for (const [pattern, why] of FORBIDDEN) {
      if (pattern.test(line)) report(index + 1, 'forbidden', why);
    }
  });
}

function checkWords({ adr, titleLine, report }) {
  const words = countWords(adr.html);
  if (words > WORD_LIMIT) report(titleLine, 'words', `${words} words; the limit is ${WORD_LIMIT}`);
}

function checkSections({ adr, titleLine, report }) {
  const first = adr.doc.getBlocks()[0];
  if (first !== undefined && first.getContext() !== 'section') report(first.getLineNumber(), 'sections', 'nothing may come before Status');
  let last = -1;
  const seen = new Set();
  for (const section of adr.doc.getSections()) {
    const title = plain(section.getTitle());
    const position = SECTIONS.indexOf(title);
    const line = section.getLineNumber();
    if (position < 0) {
      report(line, 'sections', `"${title}" is not a template section`);
    } else if (seen.has(title)) {
      report(line, 'sections', `"${title}" appears more than once`);
    } else if (position < last) {
      report(line, 'sections', `"${title}" must come before "${SECTIONS[last]}"`);
    }
    seen.add(title);
    last = Math.max(last, position);
  }
  for (const title of REQUIRED_SECTIONS) {
    if (!seen.has(title)) report(titleLine, 'sections', `the ADR has no "${title}" section`);
  }
}

function checkStatus({ adr, report }) {
  const status = adr.doc.getSections().find((section) => plain(section.getTitle()) === 'Status');
  if (status === undefined) return;
  const rule = 'the status must be Proposed, Accepted or Superseded by link:NNNN-title.adoc[ADR NNNN]';
  const [first, ...rest] = status.getBlocks();
  if (first === undefined) return report(status.getLineNumber(), 'status', rule);
  const paragraph = first.getContext() === 'paragraph' && !first.hasTitle();
  const match = paragraph ? STATUS.exec(first.getSourceLines().join('\n').trim()) : null;
  if (match === null || match[1] !== match[2]) report(first.getLineNumber(), 'status', rule);
  for (const block of rest) report(block.getLineNumber(), 'status', `Status holds one paragraph; remove this ${block.getContext()}`);
}

function checkDiagrams({ adr, adrDirectory, report }) {
  const sources = [...adr.html.matchAll(/<img\b[^>]*\ssrc="([^"]*)"/g)].map((match) => decode(match[1]));
  if (sources.length > MAX_DIAGRAMS) {
    report(undefined, 'diagrams', `${sources.length} images; the limit is ${MAX_DIAGRAMS}`);
  }
  for (const source of sources) {
    const line = lineOf(adr.source, basename(source));
    const file = resolve(adrDirectory, source);
    if (EXTERNAL.test(source) || dirname(file) !== join(adrDirectory, 'diagrams') || extname(file) !== '.png') {
      report(line, 'diagrams', `${source} is not a .png in adr/diagrams/`);
    } else if (!existsSync(file)) {
      report(line, 'diagrams', `${source} does not exist`);
    } else if (!existsSync(file.replace(/\.png$/, '.excalidraw'))) {
      report(line, 'diagrams', `${source} has no .excalidraw source beside it`);
    }
  }
  if (/<(?:video|audio|iframe)\b/.test(adr.html)) {
    report(undefined, 'diagrams', 'an ADR holds Excalidraw diagrams only, no video, audio or embeds');
  }
}

function checkLinks({ adr, adrDirectory, report }) {
  for (const [, href] of adr.html.matchAll(/<a\b[^>]*\shref="([^"]*)"/g)) {
    const target = decode(href);
    if (EXTERNAL.test(target)) continue;
    const why = unresolved(adrDirectory, target, adr.ids);
    if (why) report(lineOf(adr.source, target.replace(/^#/, '')), 'links', why);
  }
}

function checkRender({ adr, report }) {
  for (const message of adr.messages) {
    const line = message.getSourceLocation()?.getLineNumber();
    report(line, 'render', `${message.getSeverity()}: ${message.getText()}`);
  }
}

const ADR_RULES = [checkForbidden, checkWords, checkSections, checkStatus, checkDiagrams, checkLinks, checkRender];

// Repository rules.

function checkNumbering(path, adr, report) {
  const match = ADR_NAME.exec(basename(path));
  if (!match) return report(path, undefined, 'numbering', 'the file name must match NNNN-kebab-title.adoc');
  const titleIndex = adr.source.findIndex((line) => line.startsWith('= '));
  if (!adr.source[titleIndex]?.startsWith(`= ADR ${match[1]}:`)) {
    report(path, titleIndex + 1 || undefined, 'numbering', `the title must start with "= ADR ${match[1]}:"`);
  }
  return match[1];
}

// Plain Markdown links into adr/, such as [text](adr/0001-title.adoc#anchor).
// Authors write catalog and glossary links in this one form.
const MARKDOWN_ADR_LINK = /\]\((adr\/[^)\s]+)\)/g;

function checkMarkdown(root, adrPaths, report) {
  const catalog = new Map(adrPaths.map((path) => [path, 0]));
  for (const name of ['README.md', 'CONTEXT.md']) {
    const file = join(root, name);
    if (!existsSync(file)) continue;
    const text = readFileSync(file, 'utf8');
    for (const match of text.matchAll(MARKDOWN_ADR_LINK)) {
      const target = match[1];
      const line = text.slice(0, match.index).split('\n').length;
      const why = unresolved(root, target, new Set());
      if (why) report(name, line, 'links', why);
      const path = target.split('#')[0];
      if (name !== 'README.md' || !catalog.has(path)) continue;
      if (catalog.get(path) > 0) report(name, line, 'catalog', `${path} is linked more than once`);
      catalog.set(path, catalog.get(path) + 1);
    }
  }
  for (const [path, count] of catalog) {
    if (count === 0) report('README.md', undefined, 'catalog', `${path} is not linked`);
  }
}

function readSkipList(root) {
  const file = join(root, SKIP_LIST);
  if (!existsSync(file)) return [];
  return readFileSync(file, 'utf8')
    .split('\n')
    .map((text, index) => ({ path: text.replace(/#.*/, '').trim(), line: index + 1 }))
    .filter((entry) => entry.path !== '');
}

function lint(root) {
  const adrDirectory = join(root, 'adr');
  if (!existsSync(adrDirectory)) throw new UsageError(`${adrDirectory} does not exist`);
  const adrPaths = readdirSync(adrDirectory)
    .filter((name) => name.endsWith('.adoc') && name !== 'template.adoc')
    .sort()
    .map((name) => `adr/${name}`);
  const violations = [];
  const report = (path, line, rule, message) => violations.push({ path, line, rule, message });
  const skipList = readSkipList(root);
  const skipped = new Set(skipList.map((entry) => entry.path));
  for (const { path, line } of skipList) {
    if (!adrPaths.includes(path)) report(SKIP_LIST, line, 'skip', `${path} is not an ADR in adr/`);
  }

  const numbers = new Map();
  for (const path of adrPaths) {
    const adr = render(join(root, path));
    const number = checkNumbering(path, adr, report);
    if (number) numbers.set(number, [...(numbers.get(number) ?? []), path]);
    const own = [];
    const context = {
      adr,
      adrDirectory,
      titleLine: adr.source.findIndex((line) => line.startsWith('= ')) + 1 || undefined,
      report: (line, rule, message) => own.push({ path, line, rule, message }),
    };
    for (const check of ADR_RULES) check(context);
    if (!skipped.has(path)) violations.push(...own);
    else if (own.length === 0) {
      const line = skipList.find((entry) => entry.path === path).line;
      report(SKIP_LIST, line, 'skip', `${path} passes every rule; remove it from the skip list`);
    }
  }
  for (const [number, paths] of numbers) {
    if (paths.length > 1) {
      for (const path of paths) report(path, undefined, 'numbering', `ADR ${number} is used by ${paths.join(', ')}`);
    }
  }
  checkMarkdown(root, adrPaths, report);
  return violations.sort((a, b) => a.path.localeCompare(b.path) || (a.line ?? 0) - (b.line ?? 0));
}

function format({ path, line, rule, message }) {
  return `${path}${line === undefined ? '' : `:${line}`}: ${rule}: ${message}`;
}

function main(args) {
  let root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  for (let index = 0; index < args.length; index += 1) {
    if (args[index] === '-h' || args[index] === '--help') {
      process.stdout.write(HELP);
      return 0;
    }
    if (args[index] !== '--root' || args[index + 1] === undefined) {
      throw new UsageError(`unknown or incomplete option ${args[index]}; run with --help`);
    }
    root = resolve(args[++index]);
  }
  const violations = lint(root);
  for (const violation of violations) console.log(format(violation));
  return violations.length === 0 ? 0 : 1;
}

if (import.meta.main) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (error) {
    console.error(`lint-adrs: ${error instanceof UsageError ? error.message : error.stack}`);
    process.exitCode = 2;
  }
}
