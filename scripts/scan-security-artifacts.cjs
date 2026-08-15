#!/usr/bin/env node

/**
 * Offline credential/artifact scanner.
 *
 * Reports only relative paths and redacted credential categories. Matching
 * values are deliberately never printed or serialized.
 */

'use strict';

const fs = require('node:fs');
const path = require('node:path');

const WORKSPACE_ROOT = path.resolve(__dirname, '..');
const INCLUDE_QUARANTINE = process.argv.includes('--include-quarantine');
const CHUNK_BYTES = 1024 * 1024;
const OVERLAP_BYTES = 1024;

const EXCLUDED_DIRECTORIES = new Set(['.git', 'node_modules']);
const QUARANTINE_RELATIVE = path.join('artifacts', 'quarantine');

// Stable fingerprints and high-confidence credential formats only. Keep these
// patterns narrow so generated lockfiles and documentation do not create noise.
const PATTERNS = [
  {
    category: 'retired-device-enrollment-secret',
    expression: /os[-_]mini[-_]device[-_]reg[-_]\d{4}/i,
    stableFingerprint: true,
  },
  {
    category: 'retired-football-provider-credential',
    expression: /5940[a-f0-9]{28}/i,
    stableFingerprint: true,
  },
  {
    category: 'private-key-material',
    expression: /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/,
  },
  {
    category: 'aws-access-key-id',
    expression: /(?<![A-Z0-9])(?:AKIA|ASIA)[A-Z0-9]{16}(?![A-Z0-9])/,
  },
  {
    category: 'github-access-token',
    expression: /(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{36,255}/,
  },
  {
    category: 'slack-access-token',
    expression: /xox[baprs]-[A-Za-z0-9-]{20,}/,
  },
  {
    category: 'google-api-key',
    expression: /AIza[0-9A-Za-z_-]{35}/,
  },
  {
    category: 'hardcoded-secret-assignment',
    expression:
      /\b(?:api[_-]?key|access[_-]?token|client[_-]?secret|device[_-]?(?:registration|enrollment)[_-]?secret|password)\b\s*[:=]\s*["'][A-Za-z0-9_./+=:-]{16,}["']/i,
  },
];

function toRelative(absolutePath) {
  return path.relative(WORKSPACE_ROOT, absolutePath).split(path.sep).join('/');
}

function isQuarantineDirectory(absolutePath) {
  const relative = path.relative(WORKSPACE_ROOT, absolutePath);
  return (
    relative === QUARANTINE_RELATIVE ||
    relative.startsWith(`${QUARANTINE_RELATIVE}${path.sep}`)
  );
}

function collectFiles(directory, output) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.isSymbolicLink()) continue;
    const absolute = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      if (EXCLUDED_DIRECTORIES.has(entry.name)) continue;
      if (!INCLUDE_QUARANTINE && isQuarantineDirectory(absolute)) continue;
      collectFiles(absolute, output);
      continue;
    }

    if (entry.isFile()) output.push(absolute);
  }
}

function scanFile(filePath) {
  const matched = new Set();
  const relative = toRelative(filePath);
  const genericEligible = ![
    'os-browser-mobile/android/app/build/',
    'mobile/android/app/build/',
    'docs/superpowers/plans/',
  ].some((prefix) => relative.startsWith(prefix));
  const descriptor = fs.openSync(filePath, 'r');
  const buffer = Buffer.allocUnsafe(CHUNK_BYTES);
  let carry = Buffer.alloc(0);

  try {
    let bytesRead;
    do {
      bytesRead = fs.readSync(descriptor, buffer, 0, buffer.length, null);
      if (bytesRead === 0) break;

      const current = Buffer.concat([carry, buffer.subarray(0, bytesRead)]);
      const text = current.toString('latin1');
      for (const pattern of PATTERNS) {
        if (!genericEligible && !pattern.stableFingerprint) continue;
        if (!matched.has(pattern.category) && pattern.expression.test(text)) {
          matched.add(pattern.category);
        }
      }

      const overlap = Math.min(OVERLAP_BYTES, current.length);
      carry = Buffer.from(current.subarray(current.length - overlap));
    } while (bytesRead > 0);
  } finally {
    fs.closeSync(descriptor);
  }

  return matched;
}

function main() {
  const files = [];
  collectFiles(WORKSPACE_ROOT, files);

  const findings = [];
  const unreadable = [];
  for (const file of files) {
    try {
      for (const category of scanFile(file)) {
        findings.push({ category, path: toRelative(file) });
      }
    } catch (error) {
      unreadable.push({ path: toRelative(file), code: error.code || 'READ_ERROR' });
    }
  }

  findings.sort((a, b) =>
    `${a.category}:${a.path}`.localeCompare(`${b.category}:${b.path}`),
  );
  unreadable.sort((a, b) => a.path.localeCompare(b.path));

  if (findings.length === 0 && unreadable.length === 0) {
    console.log('Security artifact scan: PASS');
  } else {
    console.error('Security artifact scan: FAIL');
    for (const finding of findings) {
      console.error(`- ${finding.category}: ${finding.path}`);
    }
    for (const failure of unreadable) {
      console.error(`- unreadable-file (${failure.code}): ${failure.path}`);
    }
  }

  console.log(`Scanned ${files.length} files.`);
  console.log(
    `Excluded directories: .git, node_modules${
      INCLUDE_QUARANTINE ? '' : ', artifacts/quarantine'
    }.`,
  );
  console.log('Matches are redacted; raw credential values are never printed.');

  process.exitCode = findings.length > 0 || unreadable.length > 0 ? 1 : 0;
}

main();
