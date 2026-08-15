# OS Browser Gov Phase 1 Release Hardening Plan

**Status:** In progress on 2026-08-15
**Branch:** `codex/production-containment`
**Release posture:** Source/dev synthetic testing only; external pilot remains NO-GO.

## Objective

Turn Sprint 0 containment into enforceable release controls without re-enabling quarantined capabilities.

## Workstream 1: Desktop release controls

- Add Windows CI for clean install, containment tests, workspace typechecks, build and production audit.
- Add packaged-artifact verification for Chromium notices and Authenticode signatures.
- Keep signed packaging dependent on operator-provisioned signing credentials.

## Workstream 2: Mobile repair

- Fix current strict TypeScript failures without weakening compiler settings.
- Apply only compatible dependency remediation; do not use forced audit fixes.
- Preserve disabled device enrollment, GovChat, identity and Matrix boundaries.

## Workstream 3: Artifact and credential containment

- Scan source and distributables for stable secret fingerprints without printing values.
- Move known stale distributables into a recoverable quarantine after validating every resolved path remains inside the workspace.
- Record hashes and operator-only rotation/revocation steps for provider, device and Matrix credentials.

## Verification gate

- Root containment tests and all workspace typechecks pass.
- Desktop and mobile builds pass where supported by the repository.
- Production audits are captured separately for root and mobile.
- Secret scanner reports no releasable artifact containing a retired credential.
- CI/release scripts fail closed when signatures or license notices are absent.

## External dependencies

- Organization-controlled Windows code-signing certificate or HSM.
- Access to Cloudflare/provider secret stores and Matrix administration.
- Clean Windows VM for install, update and rollback tests.
- Independent penetration, privacy/DPO and accessibility review.
