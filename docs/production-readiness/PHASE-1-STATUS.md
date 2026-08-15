# Phase 1 release-hardening status

Status: **implemented and locally verified; external pilot remains NO-GO**.

## Completed controls

- Windows CI performs a clean install, containment tests, credential scanning, all workspace typechecks, a fresh desktop build and a high-severity dependency audit.
- Signed Windows packaging is a separate protected-environment job and refuses missing signing credentials.
- Package verification rejects missing Chromium/Electron notices and invalid or absent Authenticode signatures.
- Mobile strict TypeScript, Expo compatibility and dependency-tree validation pass in a dedicated Windows CI workflow.
- The mobile audit gate rejects critical findings or any regression beyond the reviewed 10 high, 7 moderate and 17 total ceiling; passing this ceiling is not release acceptance.
- Eight stale secret-bearing or unsigned artifacts were recoverably moved into a dated quarantine with SHA-256 evidence; nothing was deleted.
- The active-tree security scanner passes and is enforced in CI. Evidence-mode scanning continues to detect the retired fingerprints inside quarantine without printing their values.

## Local evidence

- Root containment tests: 11/11 pass.
- Root/shared/preload/renderer/main/Worker strict typechecks: pass.
- Desktop build: pass.
- Root dependency audit: zero known vulnerabilities.
- Mobile strict typecheck, Expo compatibility and dependency tree: pass.
- Mobile audit: 0 critical, 10 high, 7 moderate; external-pilot NO-GO pending upstream-compatible remediation or formal reachability disposition.
- Existing unsigned package: correctly rejected for missing Chromium notice and invalid Authenticode signatures.

## Remaining operator and independent gates

- Revoke the burned device/provider credentials and all legacy Matrix/GovChat/messaging sessions; purge approved server-side records and external stale artifacts.
- Configure the protected GitHub release environment and organization-controlled Windows signing credentials.
- Produce and verify a signed Electron 43 installer and update, including clean-VM install, upgrade, rollback, uninstall, SmartScreen and timestamp evidence.
- Generate and retain SBOM/provenance evidence for the promoted artifact.
- Complete runtime integration, performance, accessibility, penetration, privacy/DPO and managed-pilot acceptance.

Disabled identity, private browsing, Vault, password storage, messaging, AskOzzy enrollment and related administration must remain disabled until their individual capability gates pass.
