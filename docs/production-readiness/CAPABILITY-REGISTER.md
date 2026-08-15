# OS Browser Gov internal-alpha capability register

Last reviewed: 2026-08-15

This register is the launch truth source. A capability may be re-enabled only when its acceptance evidence is attached to the release record.

| Capability | Alpha status | User boundary | Evidence required for promotion |
|---|---|---|---|
| Chromium browsing, tabs, downloads, bookmarks | Build-pass; runtime unverified | Synthetic, non-sensitive testing only | Electron integration tests and clean-VM launch/install smoke |
| Certificate validation | Enabled | Invalid certificates are blocked for every domain | Automated invalid, expired, wrong-host and self-signed tests |
| Government portal shortcuts | Enabled | Convenience links, never proof of authenticity | Managed exact-domain registry, ownership review and link monitoring |
| Content blocking | Partial | Rule-based blocking; not malware protection or anonymity | False-positive/negative corpus and bypass testing |
| Data Meter | Partial | Estimated usage only; Lite Mode/compression disabled | Measured network accounting accuracy and carrier-plan validation |
| Ghanaian Phrasebook | Preview | Limited supported phrases; no full-page translation | Linguist review, coverage matrix and fallback behavior tests |
| Tab recovery | Partial | Restores saved tab URLs; not forms, scroll state or unsaved work | Crash/power-loss recovery matrix |
| AI and AskOzzy | Disabled | All legacy device tokens are rejected; new enrollment is disabled | Authoritative device identity, retention/residency policy and prompt-data controls |
| Private browsing | Disabled | No privacy/isolation claim | Per-window session architecture plus cookie/cache/history deletion tests |
| Offline page capture and form queue | Disabled | Deep links route to Help | Complete capture fidelity, CSP/form safety and replay/idempotency tests |
| GovChat and legacy messaging | Disabled/quarantined | No identity or chat entry points | Authoritative OIDC/passkey identity, device verification, E2EE audit, retention/recovery tests |
| GhanaCard/identity storage | Disabled | Deep links route to Help | OS-bound encryption, deletion/recovery, DPO approval and shared-workstation tests |
| Password storage/autofill | Disabled | Main-process autofill denies deterministically | Credential vault threat model, OS-bound keys, origin binding and phishing tests |
| Mobile Money records | Disabled | No account linking, payments, recipient verification or provider receipts | Provider integration, reconciliation, fraud controls and regulatory review |
| Agent page/workflow evaluation | Disabled | Arbitrary code and generic page evaluation reject | Typed operator allowlist, capability grants and hostile-expression tests |

## Release interpretation

- **Internal alpha:** Conditional GO for source/dev testing with synthetic, non-sensitive data.
- **External/OHCS pilot:** NO-GO until every applicable release gate is evidenced.
- **Pan-African consumer release:** Out of scope until the Ghana managed-deployment model is proven.
