import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { wordCount } from '../scripts/lint-adrs.mjs';

// Each document's title is one word.
function count(body) {
  const file = join(mkdtempSync(join(tmpdir(), 'adr-words-')), 'doc.adoc');
  writeFileSync(file, `= Title\n:an-attribute: holds words that never show\n\n${body}\n`);
  return wordCount(file);
}

test('counts the words a reader sees', () => {
  assert.equal(count('one two three'), 4);
});

test('leaves out comments and attribute entries', () => {
  assert.equal(count('one two\n// three four five\n\n////\nsix seven\n////'), 3);
});

test('leaves out URLs and link targets but counts link text', () => {
  assert.equal(count('one https://example.com/a-b[link text] https://bare.example.com link:0002-x.adoc[ADR]'), 5);
});

test('counts a hyphenated word once and splits words around a dash', () => {
  assert.equal(count('well-known re-entry one -- two'), 5);
});

test('counts table cells and listing blocks', () => {
  assert.equal(count('|===\n| alpha | beta\n|==='), 3);
  assert.equal(count('----\nlet x = 1;\n----'), 4);
});

test('leaves out image alt text and anchor metadata', () => {
  assert.equal(count('[[an-anchor]]\nimage::diagrams/a.png[Many words of alt text]'), 1);
});
