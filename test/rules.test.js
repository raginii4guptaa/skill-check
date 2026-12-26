import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateSource } from '../src/index.js';

/** Build a SKILL.md and lint it as if it lived at skills/<slug>/SKILL.md */
function lint(frontmatter, body = 'A'.repeat(10) + ' word '.repeat(40), slug = 'my-skill') {
  const source = `---\n${frontmatter}\n---\n${body}`;
  return validateSource(source, `/skills/${slug}/SKILL.md`);
}

const has = (result, ruleId) => result.findings.some((f) => f.rule === ruleId);

const GOOD = 'name: my-skill\ndescription: Use this when the user asks to do the specific thing it does.';

test('a well-formed skill produces no findings', () => {
  const result = lint(GOOD);
  assert.deepEqual(result.findings, [], JSON.stringify(result.findings, null, 2));
});

test('flags missing frontmatter', () => {
  const result = validateSource('no frontmatter here', '/skills/my-skill/SKILL.md');
  assert.ok(has(result, 'frontmatter-present'));
});

test('flags a missing name', () => {
  assert.ok(has(lint('description: Use this when the user needs the thing done properly.'), 'name-required'));
});

test('flags a non-kebab-case name', () => {
  assert.ok(has(lint('name: MySkill\ndescription: Use when the user asks for it clearly.'), 'name-format'));
});

test('flags a name that does not match its directory', () => {
  const result = lint(GOOD, undefined, 'different-dir');
  assert.ok(has(result, 'name-matches-directory'));
});

test('flags a missing description', () => {
  assert.ok(has(lint('name: my-skill'), 'description-required'));
});

test('flags a description that is too short', () => {
  assert.ok(has(lint('name: my-skill\ndescription: Does stuff'), 'description-length'));
});

test('flags a description with no trigger condition', () => {
  const fm = 'name: my-skill\ndescription: A comprehensive utility for processing data files in bulk.';
  assert.ok(has(lint(fm), 'description-triggers'));
});

test('accepts a description that states a trigger', () => {
  const fm = 'name: my-skill\ndescription: Use when the user needs to process data files in bulk.';
  assert.ok(!has(lint(fm), 'description-triggers'));
});

test('flags an empty body', () => {
  assert.ok(has(lint(GOOD, ''), 'body-not-empty'));
});

test('flags a body that is too thin', () => {
  assert.ok(has(lint(GOOD, 'Do the thing.'), 'body-not-empty'));
});

test('flags placeholder text in prose', () => {
  assert.ok(has(lint(GOOD, 'TODO write this later. ' + 'word '.repeat(40)), 'no-placeholder-text'));
});

// Regression: a TODO inside a fenced example is intentional and must not warn.
test('ignores placeholder text inside fenced code', () => {
  const body = ['Here is an example:', '```js', '// TODO: fill this in', '```', 'word '.repeat(40)].join('\n');
  assert.ok(!has(lint(GOOD, body), 'no-placeholder-text'));
});

test('flags an unknown tool in allowed-tools', () => {
  const fm = `${GOOD}\nallowed-tools: [Read, Wrte]`;
  assert.ok(has(lint(fm), 'allowed-tools-valid'));
});

test('accepts known and namespaced tools', () => {
  const fm = `${GOOD}\nallowed-tools: [Read, Write, Bash(git:*), mcp__thing__do]`;
  assert.ok(!has(lint(fm), 'allowed-tools-valid'));
});

test('disable option skips a rule', () => {
  const source = `---\nname: WrongCase\ndescription: Use when the user asks for the thing.\n---\n${'word '.repeat(40)}`;
  const result = validateSource(source, '/skills/WrongCase/SKILL.md', { disable: ['name-format'] });
  assert.ok(!has(result, 'name-format'));
});

test('findings are sorted by line', () => {
  const result = lint('name: BadName\ndescription: short');
  const lines = result.findings.map((f) => f.line);
  assert.deepEqual(lines, [...lines].sort((a, b) => a - b));
});

test('flags misspelled frontmatter keys close to known ones', () => {
  const fm = 'name: my-skill\ndescriptions: Use when the user asks for the thing clearly.\nalowed-tools: [Read]';
  const result = lint(fm);
  const findings = result.findings.filter((f) => f.rule === 'frontmatter-known-keys');
  assert.equal(findings.length, 2, JSON.stringify(findings, null, 2));
  assert.ok(findings.some((f) => f.hint.includes('"description"')));
  assert.ok(findings.some((f) => f.hint.includes('"allowed-tools"')));
});

test('accepts valid frontmatter keys', () => {
  const fm = `${GOOD}\nallowed-tools: [Read]\nlicense: MIT`;
  assert.ok(!has(lint(fm), 'frontmatter-known-keys'));
});

test('ignores distant custom frontmatter keys', () => {
  const fm = `${GOOD}\ncustom-owner-team: platform`;
  assert.ok(!has(lint(fm), 'frontmatter-known-keys'));
});
