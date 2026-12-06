---
name: verify-enacted-law-votes
description: Audit member votes on enacted laws against official parliamentary roll calls. Invoke only when the user explicitly requests an enacted-law vote audit.
---

# On-demand enacted law vote verification

## Invocation and boundaries

Run only in response to an explicit user request to verify votes on enacted laws. A request to install or edit the agent, publish a page, or run the general wiki verifier does not authorise this audit. Repository edits, builds, CI and source updates never trigger it.

The request must identify an Act ID or URL, a list of Acts, or a jurisdiction and parliamentary term. Honour explicit chamber, stage or member filters. Without a narrower filter, audit every roll call on each scoped Act in both chambers, including procedure and amendments, and distinguish those motions from votes on passage. Ask for the missing scope before collecting evidence.

- **Codex parent:** invoke `$verify-enacted-law-votes` with the scope, then delegate to one `enacted-law-vote-verifier` using `.codex/agents/enacted-law-vote-verifier.toml` where custom agents are supported. In a session with generic delegation, give the subagent the exact requested scope and direct it to this file. Pass the explicit user audit request and any revision the user named. If the session cannot delegate, report the limitation.
- **Cursor parent:** explicitly ask the `enacted-law-vote-verifier` subagent to audit the specified scope. The project definition is `.cursor/agents/enacted-law-vote-verifier.md`.
- **Delegated verifier:** perform the work below directly. Return findings to the parent. Read the checkout, and use temporary evidence files outside the repository where permitted. Leave the site, vote data and verification log untouched. Do not delegate further.
- **Parent review:** confirm the report distinguishes conflicts from evidence gaps and spot-check the cited pages and totals before presenting it. Any correction, log entry or other persistent change is a separate task.

Example request:

> Use the enacted-law-vote-verifier to verify every recorded member vote for Victorian Act 2024-36 against the official proceedings. Report conflicts and gaps.

## Forensic procedure

1. **Pin what the wiki says.** Record the full Git revision, dirty state, exact Act IDs and routes, and audit date in Australia/Melbourne for Victoria. Record a SHA-256 hash for any uncommitted input. Join the Act ID in `data/elections/australia/victoria/victoria-2026/legislation.json` to `act_passages.json` and `act_divisions.json` under `data/elections/australia/victoria/victoria-2026/legislative-votes/` for the correct parliamentary term. See `data/elections/australia/victoria/legislative-votes/README.md` for the table keys. Trace the Act route and vote component, including `ActPassageVotes.tsx` where used. Record the displayed stage, date, counts and citations or distinguish an unrendered data record from a display claim. Read local repository citations through Git or the working tree.
2. **Find the actual division.** Open the official Votes and Proceedings for the Legislative Assembly, the Minutes of Proceedings for the Legislative Council, or the equivalent official journal elsewhere. Match the chamber, parliamentary sitting, bill identity, question put and division order. Trace earlier bill titles, cognate debates and renamed Acts before attributing a division. Identify consecutive divisions on the same page, separate passage motions and combined readings. Use the parliamentary sitting date where the sitting crosses midnight. Record PDF page and printed page separately where they differ.
3. **Build an independent source roll call.** Transcribe or extract the complete published Ayes and Noes before comparing with the wiki. Check the reported tallies against the lists, looking for wrapped names, OCR errors, duplicated rows, tellers or casting votes. Inspect the original PDF page when extraction is ambiguous and check official corrections or Hansard where available. Use parliamentary biographies or dated membership records to resolve spelling variants and changes of member. Preserve the printed name and evidence for each mapping. Party affiliation and party voting patterns are insufficient evidence for an individual vote.
4. **Reconcile in both directions.** Join each stored division to its `roll_calls.json` row by `term_id` and `roll_call_id`. For each key in the `ayes` and `noes` lists, match `term_id` and `member_key` in the nested `terms` of `data/elections/australia/members.json` to find the member. Compare the source and stored side for every member in either list, even where the totals agree. Flag missing source members, wiki-only members, wrong sides, wrong identities, duplicates and missing or wrongly attributed divisions. Check the proceedings around each bill stage for omitted divisions. An empty passage list requires checking the official record for passage without a named division. A matching total alone leaves member assignments unverified.
5. **Reconcile the rendering and eligibility.** Check each displayed tally and official link against the independently checked division. For a displayed remainder, verify the occupied-seat count against dated membership and vacancy records for that chamber and subtract only the members recorded as voting. Identify uncertainty about membership or eligibility as a gap. A missing name alone supports no recorded vote. Assign absence, abstention, pairing or a presiding role only where the division-specific evidence establishes it. A voice vote or other passage without a named division leaves all individual choices unknown.

If a source is inaccessible, incomplete or ambiguous, document the evidence gap. Search snippets and the wiki's own data cannot confirm a roll call. Preserve disagreements between official versions with both references, any correction date and the reason for relying on a particular version.

## Report to the parent

- Give the requested scope, revision, audit date, Acts and chamber records checked, and the number of divisions and individual votes verified. List skipped or inaccessible records explicitly. Record each official source's title, URL and retrieval date.
- Report every **conflict** with Act ID and title, chamber, sitting date, question or stage, stored division ID and JSON pointer or page location, member name and ID where applicable, exact wiki value, official value, and a direct source link with page or section and a short quotation. Indicate whether the mismatch is in the stored data, rendered display or citation. For a missing record, identify the source entry and where the record belongs. Include a proposed correction supported by the evidence.
- List **evidence gaps** separately, with what was attempted and what remains unknown. For Acts without a named division, cite the official passage entry and report individual votes as unavailable. Mark coverage complete only when all requested records have been accounted for and verified against readable primary evidence.
