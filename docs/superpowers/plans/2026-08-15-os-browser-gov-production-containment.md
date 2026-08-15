# OS Browser Gov Production Containment Plan

**Status:** Approved for execution on 2026-08-15
**Branch:** `codex/production-containment`
**Release posture:** Internal Windows alpha; no external pilot until every P0 gate passes.

## Product premise

- Ship **OS Browser Gov** as a Windows-first continuity and trusted-service browser for Ghana's public service.
- Keep Electron for the controlled pilot while maintaining a documented path to a Chromium fork if full general-browser parity becomes mandatory.
- Disable unsafe or unverified functionality before adding features.
- Expand beyond Ghana through reviewed country packs only after the Ghana deployment model is proven.

## Sprint 0 objective

Remove immediately exploitable behavior, stop false assurance claims, establish a reproducible verification floor, and leave the repository in a state suitable for the deeper security rebuild.

## Workstream A: Desktop trust boundaries

1. Delete broad certificate-error acceptance for government and education domains.
2. Replace global sensitive-permission grants with fail-closed, origin-aware handling.
3. Preserve site COOP/COEP headers; remove the global response-header rewrite.
4. Disable workflow JavaScript evaluation and generic page-evaluation capabilities until a typed expression model exists.
5. Disable private-mode entry points until per-window browser contexts are implemented and verified.

### Gate A

- Invalid, expired, wrong-host and self-signed certificates are rejected.
- Camera, microphone, clipboard, notifications, FedCM, storage access and screen capture are denied without an explicit trusted-browser decision.
- Hostile workflow expressions cannot reach `process`, `globalThis`, constructors, Node built-ins or arbitrary page evaluation.
- No UI or documentation claims zero-trace private browsing.

## Workstream B: Worker identity and secrets

1. Disable GovChat login that accepts `staffId` as sufficient identity evidence.
2. Disable legacy messaging registration based only on a syntactic `.gov.gh` email address.
3. Remove shared client-secret authorization from device enrollment and administrative download reset.
4. Remove sensitive token/staff identifiers from logs.
5. Document the replacement contract: authoritative OIDC/passkey provisioning, short-lived sessions, rotation and revocation.

### Gate B

- Staff ID or email possession alone cannot mint an application or Matrix token.
- Extracting desktop/mobile source or artifacts yields no reusable enrollment/admin credential.
- Authentication failures return a fail-closed status and create no side effects.

## Workstream C: Product truth reset

1. Canonicalize launch positioning around OS Browser Gov.
2. Remove or qualify unsupported claims: encrypted database, military-grade, SECRET, zero trace, verified official site, complete offline save, complete translation and data residency.
3. Hide unsafe entry points disabled by Workstreams A and B.
4. Publish a capability register classifying each launch feature as working, partial, disabled or unverified.

### Gate C

- Every user-visible security, privacy, offline and verification claim maps to an executable acceptance test.
- No disabled capability remains discoverable through onboarding, menu, settings, keyboard shortcuts or documentation.

## Workstream D: Verification floor

1. Install from the lockfile in a clean environment.
2. Add root scripts for typecheck and tests without weakening TypeScript strictness.
3. Add focused regression tests for certificate policy, worker authentication and workflow-expression rejection.
4. Record current Electron/Chromium currency and create the supported-version upgrade task.
5. Produce a signed-release checklist covering CI, SBOM, third-party notices, installer signing, staged updates and rollback.

### Gate D

- Clean install, typecheck and targeted tests pass from a fresh checkout.
- Test failures block packaging.
- No production-readiness claim is made from a locally stale or unsigned artifact.

## Deferred from Sprint 0

- Full per-window/private-session architecture.
- Password manager and TOTP redesign.
- OS-bound encrypted database and Interaction Vault redesign.
- Electron major-version migration.
- Signed updater rollout infrastructure.
- New Continuity, Trusted Journey or Shared Profile functionality.
- Consumer Baobab/Africa-wide launch surfaces.

These remain P0/P1 programme work, but combining them with emergency containment would expand the blast radius before the current unsafe behavior is removed.

## Sprint completion evidence

- Source diff reviewed by security and desktop specialists.
- Targeted tests and typecheck results captured.
- Remaining P0 registry contains owner, severity, acceptance test and dependency for every item.
- External-pilot status remains **NO-GO** until the later architecture, independent penetration test, DPO, signing and pilot gates pass.

## Decision audit trail

| # | Decision | Classification | Rationale | Rejected alternative |
|---|---|---|---|---|
| 1 | OS Browser Gov first | Product premise | A narrow Ghana public-service wedge is testable and supportable | Simultaneous government and pan-African consumer launch |
| 2 | Electron for controlled pilot | Architecture | Fastest path to hardening the existing implementation | Immediate Chromium fork or Tauri rewrite |
| 3 | Disable before redesign | Security | Active critical paths must fail closed immediately | Leave unsafe features live while replacements are built |
| 4 | Preserve dirty worktree on a dedicated branch | Delivery | Protects user work while separating containment from `main` | Reset, stash or edit directly on `main` |
| 5 | Verification gates govern readiness | Release | A feature is not production-ready until its evidence exists | Self-reported completion or marketing-led release |
