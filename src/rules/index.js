/**
 * Rule registry.
 *
 * One rule per file. That is deliberate: adding a rule should never conflict
 * with anyone else's in-flight pull request. Register it here and the rest of
 * the pipeline picks it up.
 *
 * A rule is an object:
 *   {
 *     id:       kebab-case identifier, matches the filename
 *     severity: 'error' | 'warning'
 *     docs:     one line explaining why the rule exists
 *     check(skill, report): void
 *   }
 *
 * `skill` is { path, dir, slug, source, raw, data, body, endLine }.
 * `report(message, { line, hint })` records a finding. Call it zero or more times.
 */

import frontmatterPresent from './frontmatter-present.js';
import nameRequired from './name-required.js';
import nameFormat from './name-format.js';
import nameMatchesDirectory from './name-matches-directory.js';
import descriptionRequired from './description-required.js';
import descriptionLength from './description-length.js';
import descriptionTriggers from './description-triggers.js';
import bodyNotEmpty from './body-not-empty.js';
import noPlaceholderText from './no-placeholder-text.js';
import allowedToolsValid from './allowed-tools-valid.js';
import frontmatterKnownKeys from './frontmatter-known-keys.js';
import fileSize from './file-size.js';

export const rules = [
  frontmatterPresent,
  nameRequired,
  nameFormat,
  nameMatchesDirectory,
  descriptionRequired,
  descriptionLength,
  descriptionTriggers,
  bodyNotEmpty,
  noPlaceholderText,
  allowedToolsValid,
  frontmatterKnownKeys,
  fileSize,
];

export const rulesById = new Map(rules.map((rule) => [rule.id, rule]));
