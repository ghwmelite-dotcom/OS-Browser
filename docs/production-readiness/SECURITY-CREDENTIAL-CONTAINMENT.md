# Security credential and artifact containment

Last reviewed: 2026-08-15
Status: **local artifact containment implemented; external rotation evidence pending**

This document is the security operating record for retired client credentials
and stale distributables. It does not replace the release controls in
`RELEASE-GATES.md`.

## Local controls

- `scripts/scan-security-artifacts.cjs` scans source and distributables for
  stable retired-credential fingerprints and high-confidence private credential
  formats. It reports categories and paths only and exits nonzero on a match or
  unreadable file.
- `scripts/quarantine-security-artifacts.ps1` validates exact paths are inside
  the workspace, records SHA-256/size/timestamp evidence, moves files to a dated
  quarantine, and verifies the post-move hashes. It never deletes an artifact.
- `artifacts/quarantine/2026-08-15-phase1/manifest.json` is the inventory and
  recovery record. Quarantined binaries remain local and Git-ignored.
- The active-tree scanner excludes quarantine by default. CI must run the
  default command; evidence review may use `--include-quarantine` and expect a
  nonzero result for retained retired-credential carriers.

## Operator-only credential rotation

Run these actions only from an authenticated, organization-managed workstation.
Select and record the intended Cloudflare account, Worker environment, Matrix
homeserver, and provider tenant before changing anything. Never place a secret
on a command line, in a ticket, in chat, or in shell history.

### Retired device enrollment credential

1. Confirm the deployed Worker no longer depends on the legacy shared secret and
   that device registration returns the configured quarantine response with no
   KV mutation.
2. In the scoped Worker directory, remove the obsolete secret interactively:

   ```powershell
   cd worker
   npx wrangler secret delete DEVICE_REGISTRATION_SECRET
   ```

3. Inventory `device:*` KV records using the bound production namespace. Export
   only identifiers and timestamps, obtain change approval, then delete each
   exact legacy record. Do not use an unreviewed wildcard or an invented
   namespace ID.
4. Revoke all legacy device tokens/sessions server-side. Verify an old token is
   rejected and that no replacement token can be minted while enrollment is
   quarantined.

### Football data provider credential

1. Revoke the exposed credential in the provider console and record the
   provider's revocation confirmation. Treat every historical copy as burned.
2. Create a least-privilege replacement with the smallest available quota and
   origin/service restrictions.
3. Store it through Wrangler's interactive prompt, never inline:

   ```powershell
   cd worker
   npx wrangler secret put FOOTBALL_API_KEY
   ```

4. Verify a synthetic provider request succeeds through the Worker, direct use
   of the retired credential fails, responses/logs contain no credential, and
   quota alerts are enabled.

### Matrix and GovChat credentials

1. Rotate the Synapse registration secret in the managed homeserver secret
   store, then reload/restart Synapse using the deployment's approved procedure.
   Do not invent a container, service, or configuration path.
2. Disable the legacy shared-secret registration surface and confirm
   registration requires the future authoritative identity provider.
3. Using authenticated Synapse administration tooling, revoke access tokens and
   sessions issued by the quarantined GovChat workflow. Reset or disable affected
   accounts only under the identity-owner and records-retention process.
4. Inventory `govchat-session:*` and `msg-session:*` records in the bound
   production KV namespace, obtain approval, and delete exact legacy keys. Do
   not infer a namespace ID from local configuration.
5. Verify GovChat, messaging, token recovery, admin reset, and `/api/v1/auth/me`
   remain fail-closed with no account, token, or KV side effect.

## Evidence checklist

The rotation is incomplete until the release record contains all of the
following, with secret values redacted:

- operator, approver, UTC timestamp, account/environment labels, and change ID;
- provider and Synapse revocation confirmations;
- counts of legacy KV records before and after cleanup, without tokens or PII;
- proof that retired credentials and tokens are rejected;
- proof that replacement provider access is Worker-only and least privilege;
- default scanner PASS output and quarantine-inclusive expected FAIL output;
- manifest SHA-256 verification and confirmation that no quarantined binary is
  present in a release, upload directory, package registry, or download channel.

Until the external rotations and purges are evidenced, device enrollment,
AskOzzy, GovChat, legacy messaging, registration/recovery, and administrative
reset remain disabled.
