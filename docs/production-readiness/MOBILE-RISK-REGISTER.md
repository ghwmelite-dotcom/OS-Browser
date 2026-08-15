# Mobile dependency risk register

**Status:** External-pilot NO-GO
**Scope:** `os-browser-mobile`
**Reviewed baseline:** 10 high, 7 moderate, 17 total, 0 critical

## Decision

The current audit count is a temporary CI regression ceiling, not a release-risk acceptance. Mobile builds may proceed for internal engineering validation only. External pilot distribution remains blocked until the residual findings are removed by compatible upstream updates or each affected path receives an evidence-backed security disposition and release approval.

## Confirmed state

- `npm audit` reports 17 transitive findings: 10 high and 7 moderate, with no critical finding.
- The remaining advisories are reached through Expo/React Native build tooling, including Metro image-processing paths and Expo configuration/Xcode tooling.
- The compatible Expo SDK 55 patch set is installed. npm's automated forced remediation proposes incompatible or breaking package changes, so it is prohibited for this baseline.
- AskOzzy device enrollment remains contained. This work does not enable GovChat, Matrix, or identity features.

## Automated gates

The Windows mobile CI job runs a clean install, strict TypeScript checking, Expo compatibility validation, full dependency-tree validation, and JSON-based audit evaluation. It fails when:

- any critical vulnerability is present;
- high findings exceed 10;
- moderate findings exceed 7;
- total findings exceed 17; or
- `npm audit` cannot run or return a valid report.

Passing the audit ceiling means only that dependency risk has not regressed beyond the reviewed snapshot. It does not change the external-pilot NO-GO decision.

## Exit criteria

External pilot remains blocked until all of the following are recorded:

1. Compatible upstream dependency updates have been applied and the audit rerun without `--force`.
2. Every remaining high or moderate path is mapped to shipped runtime code versus developer/build-only exposure.
3. High findings are eliminated, or each residual advisory has a documented exploitability assessment, compensating controls, owner, expiry date, and security approval.
4. A clean Windows CI run is attached to the release candidate.

## Operating rule

Do not use `npm audit fix --force`, downgrade Expo, or perform an Expo/React Native major migration as an automated remediation. Any SDK migration requires a separately scoped compatibility and device-validation plan.
