# OS Browser Gov release gates

No installer, APK or update is releasable merely because it builds.

## P0 gates before an external pilot

- [x] Electron upgraded to 43.4.0 and source build passes.
- [x] Production dependency audit reports zero known vulnerabilities.
- [x] Invalid certificate paths fail closed.
- [x] Sensitive permissions fail closed and site COOP/COEP headers are preserved.
- [x] Legacy identity, device enrollment, admin reset and arbitrary agent evaluation are quarantined.
- [x] Private, identity, password, messaging, MoMo and offline-capture entry points are disabled.
- [x] Chromium and dependency notices are preserved by packaging configuration.
- [x] Windows packaging requires code signing and update signature verification.
- [x] Deploy fail-closed containment to both legacy Worker hosts used by desktop and mobile clients.
- [x] Remove the retired device-enrollment and Synapse registration secret copies from active Worker deployments.
- [x] Delete the 7 legacy device-token and 8 legacy GovChat-session records by exact KV key.
- [x] Add an execution guard that retires the unsafe one-command Synapse bootstrap before it generates or prints credentials.
- [ ] Verify the GovChat SSH host key out of band, establish named least-privilege operator access and capture restorable backup evidence.
- [ ] Contain public Synapse traffic and keep `/_synapse/admin/...` private before using any administration credential.
- [ ] Reconstruct the potentially affected Synapse cohort, invalidate every affected device/token and rotate the homeserver registration secret.
- [ ] Repair the `govchat.askozzy.work` public TLS chain and restore client access only after credential-revocation gates pass.
- [ ] Prevent or strictly govern rollback to historical Worker versions that retain vulnerable code or retired secret bindings.
- [ ] Rotate/revoke the previously exposed football provider credential; set the replacement only with `wrangler secret put FOOTBALL_API_KEY`.
- [ ] Provision an organization-controlled Windows signing certificate/HSM and timestamping service.
- [ ] Produce a fresh signed Electron 43 installer; verify Authenticode chain, timestamp and SmartScreen behavior.
- [ ] Verify `LICENSES.chromium.html` and required third-party notices exist in the packaged artifact.
- [ ] Run install, upgrade, rollback and uninstall on clean supported Windows VMs.
- [ ] Publish a signed internal update and prove signature rejection, successful upgrade and rollback.
- [x] Add CI that builds before packaging, runs tests/typechecks and blocks unsigned artifacts.
- [ ] Emit and retain SBOM and build-provenance evidence for every promoted artifact.
- [ ] Complete independent penetration test, privacy/DPO review and managed-pilot approval.
- [ ] Fix the mobile TypeScript baseline and rebuild all APKs after secret removal; existing APKs are do-not-distribute.

## Current local evidence

- `npm test`: 11/11 containment tests pass.
- `npm run build`: shared, preload, renderer and main builds pass.
- `tsc -p worker/tsconfig.json --noEmit`: passes.
- `npm audit --omit=dev`: zero known vulnerabilities.
- Mobile strict typecheck, Expo compatibility and dependency-tree validation pass; its audit gate records 0 critical, 10 high and 7 moderate transitive findings that still block an external pilot.

## Artifact policy

- Existing `out/` and APK files predate these gates and are not release evidence.
- `forceCodeSigning: true` intentionally blocks unsigned Windows release packaging.
- Every release record must include hashes, SBOM, signer identity, timestamp, test results, license-presence assertion and rollback evidence.

## Automated desktop release controls

The `Desktop CI and signed release gate` workflow runs on Windows for every push and pull request. Its ordinary quality job performs a clean `npm ci`, containment tests, full workspace typechecking, a fresh desktop build and a high-severity dependency audit. It does not package and does not require access to signing credentials.

Signed packaging is a separate, manually requested job protected by the `desktop-release` GitHub Environment. Configure that Environment with required reviewers, the `WINDOWS_CSC_LINK` and `WINDOWS_CSC_KEY_PASSWORD` secrets, and the non-secret `WINDOWS_SIGNER_SUBJECT` and `WINDOWS_SIGNER_THUMBPRINT` environment variables. The job must remain unavailable to untrusted pull requests and must never expose either signing secret in logs or artifacts.

The signed job rebuilds before invoking electron-builder, refuses missing signing credentials, and then runs `npm run verify:package -- out`. Verification fails unless:

- `out/win-unpacked/LICENSES.chromium.html` and `LICENSE.electron.txt` exist and are non-trivial;
- at least one top-level installer and packaged application executable exist; and
- every target installer and application executable has a valid Authenticode signature;
- every signature exactly matches the environment-approved publisher subject and certificate thumbprint; and
- every signature includes a timestamp certificate.

The workflow uploads a release-candidate artifact for review; it does not publish a GitHub Release or widen an update channel. Promotion still requires the clean-VM install, upgrade, rollback, uninstall, SmartScreen, timestamp, SBOM/provenance and managed-pilot approvals listed above.
