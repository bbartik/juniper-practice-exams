# Review notes: JNCIA-Junos study guide

Review date: 2026-11-28
Scope: README.md and study-guides/JNCIA-Junos.md. This is a targeted editorial/technical review, not an exhaustive audit or a lab-validated certification blueprint.

## P0: Correct or verify technical statements

- [x] Fix the official JNCIA certification link in Sources: it currently points to JNCIP-DC. Use the current official JNCIA-Junos page and verify the exam code, changeover date, software basis, format and prerequisites against Juniper.
- [x] Replace “JNCIA-Junos is the entry point to every Juniper track” with a statement scoped to the relevant Junos-based tracks. Other tracks have distinct associate credentials.
- [x] Remove the assertion that EX switches support only virtual-router routing instances. Support varies by model and release; verify against Juniper Feature Explorer and documentation. EX9200 is an example that warrants checking.
- [x] Qualify “heavy control-plane work doesn't slow forwarding.” RE/PFE separation reduces impact on transit forwarding but does not guarantee immunity to resource exhaustion, convergence events or hardware/software failures.
- [x] Explicitly exempt /31 point-to-point and /32 host routes from the conventional IPv4 usable-host formula.
- [x] Replace the ambiguous CLI example `show route protocol static | ospf | bgp` with three separate valid commands.
- [x] Qualify the OSPF neighbor-state sequence: Attempt applies to NBMA; 2-Way can be the normal terminal state between DROther neighbors on broadcast networks.
- [x] Audit other absolute claims and platform-sensitive defaults, especially router-ID selection, ECMP forwarding-table export policy, lo0 filters, configuration modes, factory reset behavior, routing-instance support and authentication fallback. Treat these as verification targets, not confirmed errors.

## P1: Improve CCIE-to-Junos learning

Add a compact Cisco IOS-XE versus Junos comparison section focused on behavioral differences, not basic networking theory:

| Topic | IOS-XE | Junos |
|---|---|---|
| Configuration | Typically immediately active | Candidate configuration and commit |
| Route preference | Administrative distance | Preference |
| eBGP / iBGP defaults | 20 / 200 | 170 / 170 |
| OSPF default preference | 110 | 10 internal / 150 external |
| ECMP | Commonly automatic, subject to protocol/platform limits | May require forwarding-table load-balancing policy; verify platform and release |
| Packet filtering | ACL implicit deny | Firewall filter implicit discard |
| Routing policy | Route maps | Policy statements, terms and policy chains |
| VRF-lite | VRF | Commonly virtual-router instance |
| Control-plane protection | CoPP | Commonly lo0 firewall filter |

Add small prediction exercises for policy evaluation, route preference versus longest-prefix forwarding, candidate configuration and rollback, and firewall filter implicit acceptance with action modifiers. Include expected results and references.

## P2: Expand the training platform (separate follow-up work)

- Retain the concise objective-based rapid-review format; do not turn it into a textbook.
- Add guides for JNCIS-ENT, JNCIP-ENT and JNCIE-ENT, mapped to current official objectives.
- Add labs grouped by certification under labs/, with topology, starting configuration, task requirements, verification commands, expected results and a separate solution.
- Add reproducible topologies under topologies/containerlab/ and/or topologies/eve-ng/ where images and platform capabilities permit.
- Add timed integrated troubleshooting and mock scenarios at expert level.
- Keep practice questions original; do not use actual exam content.

## P1: Quality gates

- Require authoritative, relevant references for new questions and nontrivial technical claims; prefer Juniper documentation and RFCs.
- Extend the existing JSON validator to check references, duplicate/near-duplicate questions and ambiguous answer cardinality where practical. Structural validation is not technical validation.
- Test configuration examples on explicitly identified Junos platforms/releases where possible; label examples as untested when not executed. Do not claim successful lab tests without evidence.
- Check Markdown links and ensure configuration snippets distinguish literal CLI syntax from explanatory placeholders.
- Cross-check practice-question explanations affected by guide corrections.
- Preserve existing app functionality and run `python scripts/validate.py` before committing.

## Suggested implementation order for Claude

1. Verify P0 findings against primary documentation; correct the guide and any affected question-bank entries.
2. Add the CCIE comparison and compact prediction exercises.
3. Run existing validation and any feasible link/configuration checks.
4. Summarize changes, references, tests performed and unresolved platform-specific behavior.
5. Treat expansion to other certifications and lab infrastructure as a separate task unless explicitly requested.

Do not blindly implement review assertions: verify each technical change against primary sources, and record any disagreement with supporting evidence.


---

## Implementation response (2026-11-28)

Scope: all P0 and P1 items. P2 is untouched, as requested. Each change was checked against primary sources (Juniper TechLibrary, Juniper certification pages, RFCs, and Cisco docs for the comparison table). The guide's Sources section lists the links.

### P0 results
| Item | Outcome | Evidence and notes |
|---|---|---|
| Official JNCIA link | **Fixed.** It now points to `training/certification/tracks/junos/jncia-junos.html`. | That page shows JN0-106, 65 Qs, 90 min, Junos OS 21.2, no prerequisite. Juniper Certification News gives JN0-105 EOL April 5, 2026 and the new exam April 6, 2026. The cost comes from a third party and is labeled that way. |
| "Entry point to every track" | **Fixed** | Juniper's track page scopes JNCIA-Junos to the Enterprise and SP Routing & Switching tracks and the Data Center track. |
| EX supports only virtual-router | **Fixed (qualified)** | Partial disagreement: an older Juniper EX doc does say "EX Series switches only support the virtual-router instance type", which is where the original claim came from. But the EX9200 docs show `instance-type vrf` (L3VPN, EVPN-IRB). The guide now says support is platform/release dependent and points to Feature Explorer. |
| RE/PFE "doesn't slow forwarding" | **Fixed** | Reworded to "less direct impact", with the failure modes listed. Practice question os-004 (option and explanation) updated to match. |
| /31 and /32 vs the host formula | **Fixed** | Formula scoped to /30 and shorter. /31 cites RFC 3021. |
| `show route protocol static \| ospf \| bgp` | **Fixed** | Split into three commands. The same ambiguous pattern was also fixed in `show route detail \| extensive`, the `show interfaces [detail\|extensive]` table row, and the `filter (input \| output)` line. |
| OSPF state sequence | **Fixed** | Attempt is NBMA-only. 2-Way is normal between DROthers. RFC 2328 §10.1. |
| Router ID | **Fixed** | Uses the current `router-id` reference order: configured, instance's first loopback (or primary), non-P2P over P2P, then lowest. Older Juniper docs describe this differently ("first interface to come online", "lowest physical"), so the guide notes that and recommends setting it explicitly. New question rt-011. |
| ECMP export policy | **Qualified, not removed** | Juniper's docs call per-prefix the default and "per-packet" a misnomer for per-flow. Kept as the documented default, with a platform/release caveat and the BGP `multipath` requirement. |
| lo0 filter scope | **Qualified** | Junos OS Evolved doesn't apply the lo0 filter to management traffic (a separate management filter is needed). Per-instance lo0 units, and no per-VRF lo0 filtering on EX except EX9200, per the L3VPN platform-specific notes. pol-005 explanation updated. The example filter got the missing `prefix-list MGMT` and an "incomplete" label. |
| Configuration modes | **Refined** | `configure private` commit-failure conditions now match the Junos XML protocol doc. |
| Factory reset | **Refined** | Added a `load factory-default` vs `request system zeroize` table: commit vs reboot, root password retained on EX, dual-RE and Virtual Chassis scope, console needed afterwards. Reset-button behavior is now marked platform dependent. |
| Authentication fallback | **Confirmed correct**, wording tightened | Juniper's "Authentication Order" doc: no response → always local. Reject → local only if `password` is listed. Added the Junos OS Evolved ≤20.4R1 difference. New question cfg-012. |
| Other absolutes | Audited | Also qualified exception-traffic policing (platform dependent) and config file paths (classic Junos only). |

### P1 results
- **Cisco IOS-XE vs Junos section** (guide §8): covers all the rows suggested above, plus static route AD, router-ID tiebreak, interface units, and OSPF enablement. The Cisco values (AD 20/200/110/1, `maximum-paths` defaults 4 and BGP 1, route-map end behavior depending on application, CoPP) are cited to Cisco docs.
- **Prediction exercises** (guide §9): six exercises with collapsible expected results and references: policy evaluation, preference vs longest-prefix match, candidate and rollback, firewall implicit accept with action modifiers, router ID, and authentication fallback. Four of them also became practice questions (pol-011, rt-010, pol-012, rt-011), plus cfg-012. The bank is now 69 questions.
- **Quality gates:**
  - `validate.py` now **requires refs** from an allowlist of authoritative domains (or an explicit `noRefReason`). It enforces "(Choose N.)" matching the answer count, catches duplicate options and **near-duplicate questions** (difflib similarity: error ≥ 0.92, warn ≥ 0.85), and warns on "all/none of the above". Each new gate was negative-tested by injecting a fault.
  - The 7 previously unreferenced questions now have Juniper refs. All 69 questions have refs.
  - New `scripts/check_links.py`: offline anchor and relative-link checks (blocking in CI), plus `--online` external URL checks (an advisory CI job, because vendor sites may block runners).
  - The guide now explains its snippet conventions: untested, `<placeholder>` vs literal, `#` = explanation, RFC 5737/3849 example addresses.
  - README documents the content rules.

### Tests performed
- `python scripts/validate.py`: OK (69 questions, 0 errors, 0 warnings).
- `python scripts/check_links.py` (offline): OK, all anchors and relative links resolve.
- Validator negative tests: missing ref, non-authoritative domain, missing "(Choose N.)", and a duplicate question all trigger errors.
- Browser smoke test (headless Chromium, 390×844): home screen loads, practice and exam flows work, new questions render with code blocks and ref links, no JS errors.
- **Not performed:**
  - `check_links.py --online` couldn't run in this environment (its network proxy blocks outbound sites). It will run in GitHub Actions.
  - **None of the config snippets were lab-tested** on any platform or release. They're labeled untested in the guide.

### Unresolved / platform-specific (verification targets)
- Spacebar vs Tab completion: the distinction (Tab also completes user-defined names) is widely taught but wasn't confirmed against a current Juniper page in this pass.
- ECMP hashing defaults and limits on EX/QFX vs MX/SRX.
- Router ID behavior across older releases (the docs disagree, as noted in the guide).
- Junos OS Evolved file-system paths, and whether all CLI behaviors in the guide match Evolved.
- Feature Explorer wasn't queried model by model (for example EX4100 `vrf` support). Do this before relying on instance-type claims for a specific box.
