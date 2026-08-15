# Phase 2 external containment evidence

Recorded: 2026-08-15T10:36:23Z
Source commit: `0a3aeed96ec796e35ed4283f304c609bc6a4a47d`
Release posture: **external pilot remains NO-GO**

## Scope and operator boundary

The operation used the authenticated `Ghwmelite@gmail.com's Account` Cloudflare profile. Account IDs, secret values, session keys, access tokens and personal data are intentionally omitted from this record.

Two production Worker names were discovered because desktop and mobile clients use different hosts:

- `os-browser-api` for desktop;
- `os-browser-worker` for mobile and Matrix-facing clients.

The committed Wrangler configuration names only `os-browser-worker` and labels its shared variables as `ENVIRONMENT = "development"`. Both issues require a deployment-topology decision before routine releases.

## Pre-change evidence

Synthetic requests showed both hosts still ran the legacy implementation: device enrollment returned the shared-secret error path, download reset returned the legacy authorization path, and identity requests reached legacy parsing or execution.

Deployed secret-name inventory found the retired device-enrollment and Synapse registration secrets on `os-browser-worker`. The football provider secret was absent. Aggregate KV inventory found 7 `device:*`, 8 `govchat-session:*` and 0 `msg-session:*` records in the bound `SESSIONS` namespace.

## Actions completed

1. Clean-installed and typechecked the reviewed Worker source.
2. Produced a successful Wrangler dry-run bundle.
3. Deployed the fail-closed containment source to both Worker names in the confirmed account.
4. Verified device enrollment, download reset, GovChat, messaging and `/api/v1/auth/me` return stable 503 not-configured responses before credential removal.
5. Deleted the exact `DEVICE_REGISTRATION_SECRET` and `SYNAPSE_REGISTRATION_SECRET` Worker secret bindings; no other secret was changed.
6. Deleted the 15 exact legacy KV session keys after prefix validation. No wildcard or namespace-wide deletion was used.
7. Verified all three legacy KV prefix counts are zero.

## Post-change evidence

Both active Worker deployments now report zero deployed secrets. On both hosts:

- device enrollment returns 503 `DEVICE_ENROLLMENT_NOT_CONFIGURED`;
- `/api/v1/auth/me` returns 503 `GOVCHAT_IDENTITY_NOT_CONFIGURED`;
- GovChat and legacy messaging return their stable not-configured responses;
- download reset returns 503 `ADMIN_RESET_DISABLED`; and
- football data returns 503 because no provider credential is configured.

## Open incident and release blockers

- The exposed football provider credential still requires revocation confirmation from the API-Sports account owner. No replacement is configured.
- All eight deleted GovChat KV records contained a Matrix access token, plaintext Matrix password and device ID. KV deletion prevents application reuse, but it does not invalidate those credentials in Synapse. Because the records were deleted before external invalidation, the direct user/device mapping is no longer available from KV. The Synapse operator must reconstruct the affected population from Synapse administration records, database evidence or approved logs, then revoke/reset broadly enough; do not claim targeted invalidation without reconstructed evidence.
- Synapse SSH target authorization, server-admin token, backup evidence and approved operator are not available in this workspace.
- A status-only TLS request to `govchat.askozzy.work` failed with `SEC_E_UNTRUSTED_ROOT`. Never send credentials over that public TLS path. Perform revocation only through the verified private administration path, and repair and validate public TLS before restoring client access.
- Ports 443 and 22 are reachable, but this workstation has no pinned host key, host-specific SSH configuration or usable SSH-agent identity for the service. No Trust On First Use prompt was accepted and no password authentication was attempted. Complete the verified operator handoff in `SYNAPSE-INCIDENT-RUNBOOK.md` before server access.
- Historical Cloudflare Worker versions retain vulnerable code and old binding definitions. An authenticated rollback could reintroduce unsafe behavior. Rollback is prohibited until an approved control can restrict targets to verified containment versions or historical-version retirement is evidenced.
- GitHub has no `desktop-release` environment, signing secrets or signer identity variables. No organization-controlled signing certificate or HSM has been provisioned.
- The signed workflow exists only on the open hardening branch and cannot be dispatched from the default branch until reviewed and merged.
- Mobile remains at the reviewed dependency ceiling of 0 critical, 10 high and 7 moderate findings.
- This report is an operator record, not an independent attestation. Signed command transcripts and hashed dry-run artifacts were not retained, so those claims must be independently reproduced before release approval.

Do not re-enable AskOzzy enrollment, GovChat, legacy messaging, identity storage, private browsing or administrative reset until their individual acceptance gates pass.
