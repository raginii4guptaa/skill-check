import { lineOfKey } from '../frontmatter.js';

/**
 * Known frontmatter keys. A typo here is ignored silently, so the skill
 * behaves as though the key was never written, with no error to explain why.
 * Only keys close to a known one warn: a distant unknown key is probably
 * deliberate custom metadata and must stay quiet.
 */
const KNOWN_KEYS = [
  'name',
  'description',
  'allowed-tools',
  'license',
  'metadata',
  'disable-model-invocation',
];

export default {
  id: 'frontmatter-known-keys',
  severity: 'warning',
  docs: 'A misspelled frontmatter key is ignored silently, so the skill loses that setting with no error.',

  check(skill, report) {
    if (!skill.data || typeof skill.data !== 'object') return;

    for (const key of Object.keys(skill.data)) {
      if (KNOWN_KEYS.includes(key)) continue;

      const likely = closestKnownKey(key);
      if (!likely) continue;

      report(`Unknown frontmatter key: "${key}"`, {
        line: lineOfKey(skill.raw, key),
        hint: `Did you mean "${likely}"? A misspelled key is ignored silently.`,
      });
    }
  },
};

function closestKnownKey(key) {
  let best = null;
  let bestDistance = 3; // only warn on edit distance 1-2

  for (const known of KNOWN_KEYS) {
    const distance = levenshtein(key, known);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = known;
    }
  }

  return best;
}

function levenshtein(a, b) {
  const rows = Array.from({ length: a.length + 1 }, (_, i) => [i]);

  for (let j = 1; j <= b.length; j++) rows[0][j] = j;

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + cost);
    }
  }

  return rows[a.length][b.length];
}
