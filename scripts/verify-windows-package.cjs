'use strict';

const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

function fail(message) {
  console.error(`[package-verification] FAIL: ${message}`);
  process.exitCode = 1;
}

function regularFiles(directory, predicate) {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isFile() && predicate(entry.name))
    .map((entry) => path.join(directory, entry.name));
}

function quotePowerShell(value) {
  return `'${value.replaceAll("'", "''")}'`;
}

function authenticodeStatus(filePath) {
  const literalPath = quotePowerShell(filePath);
  const command = [
    "$ErrorActionPreference = 'Stop'",
    `$signature = Get-AuthenticodeSignature -LiteralPath ${literalPath}`,
    '[pscustomobject]@{',
    `  Path = ${literalPath}`,
    '  Status = $signature.Status.ToString()',
    "  Subject = if ($signature.SignerCertificate) { $signature.SignerCertificate.Subject } else { '' }",
    "  Thumbprint = if ($signature.SignerCertificate) { $signature.SignerCertificate.Thumbprint } else { '' }",
    '} | ConvertTo-Json -Compress',
  ].join('\n');

  const result = spawnSync('pwsh.exe', [
    '-NoLogo',
    '-NoProfile',
    '-NonInteractive',
    '-Command',
    command,
  ], { encoding: 'utf8' });

  if (result.error) {
    throw new Error(`Could not run PowerShell 7 signature verification: ${result.error.message}`);
  }
  if (result.status !== 0) {
    throw new Error(result.stderr.trim() || `PowerShell exited with code ${result.status}`);
  }

  return JSON.parse(result.stdout.trim());
}

if (process.platform !== 'win32') {
  fail('Authenticode verification must run on Windows.');
} else {
  const outDir = path.resolve(process.argv[2] || 'out');
  const unpackedDir = path.join(outDir, 'win-unpacked');
  const notices = [
    { name: 'LICENSES.chromium.html', minimumBytes: 1024 },
    { name: 'LICENSE.electron.txt', minimumBytes: 100 },
  ];

  for (const notice of notices) {
    const noticePath = path.join(unpackedDir, notice.name);
    if (!fs.existsSync(noticePath)) {
      fail(`Required notice is missing: ${noticePath}`);
      continue;
    }
    const stat = fs.statSync(noticePath);
    if (!stat.isFile() || stat.size < notice.minimumBytes) {
      fail(`Required notice is empty or truncated: ${noticePath}`);
    } else {
      console.log(`[package-verification] Notice OK: ${notice.name} (${stat.size} bytes)`);
    }
  }

  const installers = regularFiles(outDir, (name) => name.toLowerCase().endsWith('.exe'));
  const applications = regularFiles(unpackedDir, (name) => name.toLowerCase().endsWith('.exe'));

  if (installers.length === 0) fail(`No Windows installer executable found in ${outDir}`);
  if (applications.length === 0) fail(`No packaged application executable found in ${unpackedDir}`);

  for (const target of [...installers, ...applications]) {
    try {
      const signature = authenticodeStatus(target);
      if (signature.Status !== 'Valid' || !signature.Subject || !signature.Thumbprint) {
        fail(`Invalid Authenticode signature for ${target}: status=${signature.Status}, subject=${signature.Subject || 'none'}`);
      } else {
        console.log(`[package-verification] Signature OK: ${path.basename(target)} | ${signature.Subject} | ${signature.Thumbprint}`);
      }
    } catch (error) {
      fail(`${target}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  if (process.exitCode) {
    console.error('[package-verification] Release candidate rejected.');
  } else {
    console.log(`[package-verification] PASS: ${installers.length} installer(s), ${applications.length} application executable(s), and ${notices.length} notice file(s) verified.`);
  }
}
