# Sprint 0 containment status

Status: **implemented and locally verified; external pilot remains NO-GO**.

The approved containment plan was executed on `codex/production-containment`. Electron migration was pulled forward from the original deferred list because the Electron 33 runtime was EOL and carried known advisories.

## Completed

- Desktop trust boundaries now fail closed.
- Legacy identity and shared-secret administration are quarantined.
- Client-embedded enrollment credentials and the hardcoded football provider credential were removed from source.
- Unsafe or unverified sensitive features are absent from the active renderer graph.
- Product copy identifies an internal alpha and removes categorical security/privacy claims.
- Electron, Matrix SDK, Wrangler, electron-builder, electron-updater and esbuild were upgraded.
- Signed packaging and third-party notice preservation are enforced in configuration.
- Eleven source-level containment tests, all workspace typechecks and the complete desktop build pass.
- Production dependency audit reports zero known vulnerabilities.

## Not completed

- No clean-VM Electron runtime test or signed installer/update exists.
- No CI, SBOM/provenance, rollback drill, independent penetration test or DPO approval exists.
- Mobile strict TypeScript now passes, but existing APKs remain stale and the reviewed transitive dependency findings still block an external pilot.
- Per-window private sessions, authoritative government identity, OS-bound encrypted storage and verified offline workflows remain future programme work.

See `CAPABILITY-REGISTER.md` and `RELEASE-GATES.md` for the governing boundaries.
