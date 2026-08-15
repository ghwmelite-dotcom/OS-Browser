# GovChat Synapse incident runbook

Status: **open incident — external pilot NO-GO**
Affected service: `govchat.askozzy.work`
Last validated: 2026-08-15

This runbook contains no credentials. Never paste a private key, password,
registration secret or Matrix access token into a command line, issue tracker,
chat, CI log or repository file.

## Current evidence

- TCP ports 443 and 22 are reachable.
- A normal Windows TLS client rejects HTTPS with `SEC_E_UNTRUSTED_ROOT`.
- The workstation has no pinned SSH host key for the service, no host-specific
  SSH configuration and no usable SSH-agent identity.
- No administration request has been sent and no first-seen SSH host key has
  been accepted.
- The eight deleted Worker KV records each contained a Matrix access token,
  plaintext Matrix password and device ID. Their direct user/device mapping is
  no longer available from KV.
- Active Worker deployments are fail-closed, but historical versions can
  restore vulnerable code or retired binding definitions if rolled back.

## Required operator handoff

The infrastructure owner must provide these through approved channels:

1. the expected SSH host-key fingerprint, verified out of band from the
   Hostinger control plane or build record;
2. a named operator identity with least-privilege SSH access;
3. the approved backup location and retention policy; and
4. the incident owner who may authorize cohort-wide credential revocation.

Do not proceed with password authentication or a Trust On First Use prompt
during this incident.

## Recovery order and acceptance evidence

### 1. Preserve evidence and back up

- Record the server, container image digests, Synapse version, Caddy version,
  running services and configuration hashes without printing secret values.
- Take and verify a restorable Postgres backup plus the Synapse signing keys,
  media configuration and required application state.
- Retain timestamps and hashes in the restricted incident record.

Gate: a second operator can locate the backup, verify its hash and describe the
restore procedure.

### 2. Contain public access and establish private administration

- Put public Matrix client and federation traffic into an explicit maintenance
  or offline state before investigating live credentials.
- Keep `/_synapse/admin/...` unavailable from the public internet and query it
  only from the homeserver or a controlled administration network.
- Establish the private administration path only after the SSH host key and
  authenticated operator identity have been verified out of band.

Gate: public clients cannot reach Synapse and the Admin API is restricted to
the verified administration path.

### 3. Reconstruct the affected cohort

- Use Synapse/Postgres administration evidence and approved logs/backups to
  enumerate locally created users, their devices and recent access tokens.
- Treat all local users created by the retired GovChat flow as potentially
  affected unless reliable evidence narrows the population.
- Do not infer a one-to-one mapping from the deleted KV count and do not claim
  targeted revocation without a retained mapping.

Gate: the incident record contains the query method, reviewed cohort count and
two-person approval. Personal identifiers stay in the restricted record, not
this repository.

### 4. Revoke credentials

- Delete every affected device or reset/deactivate the affected accounts using
  the Synapse Admin API from the private administration path. Device deletion
  invalidates its associated access token; account deactivation removes all
  devices and access tokens and must be chosen only with the incident owner's
  approval because it is more disruptive.
- Rotate the homeserver registration shared secret into a root-readable secret
  file referenced by `registration_shared_secret_path`, restart Synapse through
  the controlled deployment process and verify the retired value no longer
  works.
- Keep the replacement registration secret absent from both Worker deployments
  until an authoritative identity and enrollment design passes review.
- Revoke the exposed football-provider credential in the provider console.

Gate: tests prove legacy access tokens fail, affected devices cannot resume,
the retired registration secret fails, and no replacement secret appears in
source, logs, shell history, artifacts or active Worker bindings.

### 5. Repair TLS and restore public service

- Diagnose Caddy certificate issuance and storage from the authenticated host.
- Confirm DNS points to the intended server and that ports 80/443 reach Caddy.
- Install or reissue a publicly trusted certificate with its complete
  intermediate chain. Do not use `curl -k`, disable verification or add a
  private root to client machines as a workaround.
- Keep the public reverse proxy limited to required Matrix client and
  federation paths.

Gate: a clean client succeeds against `/_matrix/client/versions` with ordinary
certificate validation, the hostname matches, the full chain validates, the
public Admin API remains unreachable, and credential revocation gates passed.

### 6. Prevent unsafe rollback

- Record the two approved containment Worker version IDs and deployment hashes
  in the restricted release record.
- Require two-person approval for Worker deployment or rollback.
- Reject any target whose source hash, bindings and smoke-test results do not
  match an approved manifest. Historical pre-containment versions are never a
  valid rollback target.
- Re-run the 503 containment matrix immediately after every deployment change.

Gate: an independent operator cannot promote or roll back to a pre-containment
version through the normal release path.

## Rebuild requirements

The retired bootstrap script is intentionally non-operational. A replacement
must pin immutable container digests, use a secret manager or root-readable
secret files, avoid plaintext credential bundles, keep Postgres and Synapse
listeners off the public network, implement tested backup/restore, centralize
security logs without PII, and include a documented upgrade/rollback procedure.

Primary references:

- [Element Synapse Admin API](https://element-hq.github.io/synapse/latest/usage/administration/admin_api/)
- [Element Synapse user and device administration](https://element-hq.github.io/synapse/latest/admin_api/user_admin_api.html)
- [Element Synapse configuration](https://element-hq.github.io/synapse/latest/usage/configuration/config_documentation.html)
- [Synapse reverse-proxy guidance](https://matrix-org.github.io/synapse/latest/reverse_proxy.html)
