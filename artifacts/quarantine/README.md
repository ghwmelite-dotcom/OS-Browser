# Security artifact quarantine

This directory holds recoverable evidence moved out of active source and
distributable locations. Quarantined binaries are intentionally ignored by Git;
the hash manifest and this operating procedure remain reviewable.

## Scan

From the repository root:

```powershell
node scripts/scan-security-artifacts.cjs
```

The normal scan covers source and distributables, excludes `.git`,
`node_modules`, and this quarantine, and exits nonzero for a credential match or
an unreadable file. It reports only relative paths and redacted categories.

For an evidence-integrity check, include quarantined files. A nonzero result is
expected while retained evidence contains a retired credential fingerprint:

```powershell
node scripts/scan-security-artifacts.cjs --include-quarantine
```

## Quarantine

Verify all exact targets, resolved boundaries, sizes, and SHA-256 hashes without
moving anything:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/quarantine-security-artifacts.ps1 -PlanOnly
```

Perform the recoverable move only after reviewing that plan:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/quarantine-security-artifacts.ps1
```

The script refuses missing targets, existing destinations, and any resolved path
outside the workspace. It writes `manifest.json` before the first move, updates
each record as it is moved, and verifies every destination hash.

## Recovery

Recovery is an operator-approved incident action, never a release step. Read the
manifest, verify the quarantined SHA-256, ensure both paths resolve inside this
workspace, and use `Move-Item -LiteralPath` for each exact artifact. Re-run the
active scan immediately afterward. Do not execute or redistribute recovered
artifacts: they predate containment and may contain a retired credential.
