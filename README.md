# skill-check

Lint your Claude Code `SKILL.md` files. Catches the mistakes that stop a skill from ever being invoked.

```bash
npx skill-check ~/.claude/skills/
```

No dependencies. No config. Exits non-zero on errors, so it drops straight into CI.

## Why

A skill that never fires looks identical to a skill that doesn't exist. The usual causes are boring and invisible:

- The `description` says what the skill *is* instead of *when to use it*, so the model never matches on it.
- `allowed-tools` has a typo. The tool is dropped silently — no error, the skill just can't do the thing.
- `name` doesn't match the directory, so it resolves inconsistently.

`skill-check` finds these before you ship.

## Example

```
$ npx skill-check ~/.claude/skills/

seo-cluster/SKILL.md
     3  warn   Description does not state when the skill should be used.  description-triggers
            -> Start with "Use when..." or "When the user...". Name the words a user would actually say.

my-tool/SKILL.md
     2  error  Name "MyTool" is not lowercase kebab-case.  name-format
            -> Use: my-tool
     5  warn   Unknown tool in allowed-tools: "Wrte"  allowed-tools-valid
            -> Tool names are case-sensitive. Did you mean one of: Write, WebFetch, WebSearch?

118 files  1 error  2 warnings
```

## Usage

```bash
skill-check [path]              # a SKILL.md, a skill dir, or a dir of skills
skill-check --list-rules        # every rule and what it checks
skill-check --disable a,b       # skip rules by id
skill-check --quiet             # errors only
skill-check --json              # machine-readable
```

Defaults to the current directory. Follows symlinked skill directories, which is how most plugin-installed skills are laid out.

Exit codes: `0` clean · `1` errors found · `2` bad usage.

## In CI

```yaml
- uses: actions/setup-node@v4
  with:
    node-version: 20
- run: npx skill-check skills/
```

## Rules

| Rule | Severity | Catches |
|---|---|---|
| `frontmatter-present` | error | File has no YAML frontmatter, so it never loads as a skill |
| `name-required` | error | Missing `name` |
| `name-format` | error | `name` isn't lowercase kebab-case |
| `name-matches-directory` | error | `name` disagrees with its directory |
| `description-required` | error | Missing `description` |
| `description-length` | warn | Too short to carry signal, or long enough to crowd context |
| `description-triggers` | warn | Description never says *when* to use the skill |
| `body-not-empty` | warn | Body is empty or too thin to change behaviour |
| `no-placeholder-text` | warn | `TODO`, `FIXME`, unfilled `<PLACEHOLDER>` in prose |
| `allowed-tools-valid` | warn | Misspelled tool name that would be silently dropped |
| `frontmatter-known-keys` | warn | Misspelled frontmatter key close to a known one, silently ignored |
| `file-size` | warn | Large `SKILL.md` — a direct context cost on every invocation |

Run `skill-check --list-rules` for the current list.

## As a library

```js
import { validatePath, validateSource, summarize } from 'skill-check';

const results = await validatePath('./skills');
console.log(summarize(results)); // { files, errors, warnings, clean }

// Lint a buffer without touching disk
const result = validateSource(markdown, 'skills/my-skill/SKILL.md');
```

## Contributing

New rules are the most useful contribution, and they're deliberately easy: **one rule is one file**, so your PR never conflicts with anyone else's. See [CONTRIBUTING.md](CONTRIBUTING.md) — there's a walkthrough and a list of [good first issues](../../issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22).

## License

MIT
