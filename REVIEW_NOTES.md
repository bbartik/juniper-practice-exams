# Review notes: JNCIA-Junos study guide

Review date: 2026-11-28
Scope: README.md and study-guides/JNCIA-Junos.md. This is a targeted editorial/technical review, not an exhaustive audit or a lab-validated certification blueprint.

## P0: Correct or verify technical statements

- [ ] Fix the official JNCIA certification link in Sources: it currently points to JNCIP-DC. Use the current official JNCIA-Junos page and verify the exam code, changeover date, software basis, format and prerequisites against Juniper.
- [ ] Replace “JNCIA-Junos is the entry point to every Juniper track” with a statement scoped to the relevant Junos-based tracks. Other tracks have distinct associate credentials.
- [ ] Remove the assertion that EX switches support only virtual-router routing instances. Support varies by model and release; verify against Juniper Feature Explorer and documentation. EX9200 is an example that warrants checking.
- [ ] Qualify “heavy control-plane work doesn't slow forwarding.” RE/PFE separation reduces impact on transit forwarding but does not guarantee immunity to resource exhaustion, convergence events or hardware/software failures.
- [ ] Explicitly exempt /31 point-to-point and /32 host routes from the conventional IPv4 usable-host formula.
- [ ] Replace the ambiguous CLI example `show route protocol static | ospf | bgp` with three separate valid commands.
- [ ] Qualify the OSPF neighbor-state sequence: Attempt applies to NBMA; 2-Way can be the normal terminal state between DROther neighbors on broadcast networks.
- [ ] Audit other absolute claims and platform-sensitive defaults, especially router-ID selection, ECMP forwarding-table export policy, lo0 filters, configuration modes, factory reset behavior, routing-instance support and authentication fallback. Treat these as verification targets, not confirmed errors.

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
