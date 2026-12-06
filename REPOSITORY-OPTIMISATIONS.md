# Repository optimisations

Reviewed on 5 December 2026 at `8755189d7ac2d60bb9324f6e19539697750a7e8d` with a clean working tree. The review covered the static site routes, shared UI, source and archive data, verification scripts, and agent workflows. Counts below come from the checkout. Performance benefits are estimates pending measurement.

## OPT-001 · Separate district identity from map layout

**Open · Start here.** The Act vote summary passes tile records to the district name key, and the member list reads the same records for district codes. The key also imports the tile map stylesheet. The physical and tile datasets both contain the same 88 district names. The earlier cleanup in PR #80 is closed, and these dependencies are present in the reviewed revision. [Act votes](app/elections/australia/victoria-2026/enacted-laws/ActPassageVotes.tsx#L72-L85) · [Member roll call](app/elections/australia/victoria-2026/enacted-laws/MemberRollCall.tsx#L1-L10) · [District code key](components/ui/DistrictCodeKey.tsx#L1-L12) · [Physical map data](data/elections/australia/victoria/victorian-district-map.ts#L6-L20) · [Tile map data](data/elections/australia/victoria/victorian-district-tiles.ts#L1-L17)

Give each district a single name, code and stable boundary ID in a district catalogue. Key the physical bounds and tile coordinates by that ID, and give the code key its own styles and anchor helper. Act routes can then use district names and codes directly, and district renames have one source. Verify all 88 districts still match the SVG and tile layout, that the statewide and inset selection agree, and that Assembly vote links still reveal and highlight the correct code key entry.

## OPT-002 · Build the enacted-law list only on the election route

**Open.** The Act detail route imports ID and lookup helpers from `enacted-law-areas.ts`. That module also builds and sorts all nine area lists at import time, copies full records for 192 Acts, and imports the 59,898-byte campaign dataset for area headings. The election list uses each Act’s ID, title, assent date and summary. [Area loader](app/elections/australia/victoria-2026/enacted-law-areas.ts#L77-L93) · [Act route](app/elections/australia/victoria-2026/enacted-laws/%5BactId%5D/page.tsx#L1-L26) · [Election list](app/elections/australia/victoria-2026/EnactedLaws.tsx#L19-L30)

Keep the existing term membership and detail lookup available to the Act route. Build the list with just the displayed fields at the election route, using the existing caller’s area headings. This removes list construction and the campaign data dependency from Act metadata and page paths. Verify the static route set, direct links, unknown-ID 404s, area counts and ordering, and the rendered details and citations for each Act.

## OPT-003 · Read verification summaries and badges from packed records

**Open.** The verification index expands all 974 findings across seven runs to count statuses. The election badge builder calls the same full expansion before filtering by target. Its policy-location check matches 211 distinct assertion IDs across those runs. The run detail route already expands a single run by ID. [Archive reader](data/verification-log.ts#L22-L50) · [Verification index](app/verification/page.tsx#L16-L31) · [Policy badge lookup](app/elections/australia/victoria-2026/policy-verification.ts#L5-L28)

Read summary counts directly from outcome statuses and select runs by target before projecting the claim ID, location and status needed for policy badges. Keep the packed archive and use the existing detail reader for the evidence view. This avoids allocating full findings for summaries and avoids evaluating other elections’ findings for a badge. Compare all existing run counts and badge status/URL pairs, including aliases, newest run order, older-run fallback and conflict precedence. Include a second-target fixture and run the archive validator after implementation.

## OPT-004 · Give each election a shared descriptor

**Open · Prioritise before adding another election.** The homepage builds a one-entry registry and imports the campaign file for its date. The election route separately defines its title and winner display, and the enacted-law route embeds the comparison path while `ActPassageVotes` selects the prior term using Victorian seat history. The vote loader already accepts a jurisdiction and election date. [Homepage registry](app/page.tsx#L3-L21) · [Election heading](app/elections/australia/victoria-2026/page.tsx#L157-L164) · [Act backlink](app/elections/australia/victoria-2026/enacted-laws/%5BactId%5D/page.tsx#L23-L43) · [Vote term selection](app/elections/australia/victoria-2026/enacted-laws/ActPassageVotes.tsx#L19-L23) · [Term lookup](data/legislative-votes.ts#L134-L145)

Define the slug, public labels, election date, winner and preceding jurisdiction/term together in a small server-side descriptor. Use it for the homepage tile, the election’s metadata and back links, and the Act vote term lookup. Each new election gets a clear entry point and an explicit term association. Verify the existing URLs, titles, result labels and date, then use a two-election fixture with overlapping Act IDs to check that each route resolves its own term.

## OPT-005 · Share anchored panel positioning and focus handling

**Open.** The calendar, tile map and physical maps each manage panel and heading refs, initial placement, heading focus, resize observers and observer cleanup. All three render `AnchoredDetailPanel`. The physical map derives its anchor from SVG coordinates, while the other two use the bottom of a button. [Calendar effect](components/ui/ElectionCalendar.tsx#L26-L51) · [Tile-map effect](components/ui/DistrictTileMap.tsx#L17-L38) · [Physical map effect](components/ui/ElectoralDistrictMaps.tsx#L32-L58) · [Shared panel](components/ui/AnchoredDetailPanel.tsx#L4-L21)

Move the common positioning effect into one small hook that accepts the container and the anchor measurement. Let the physical map supply its SVG calculation and the extra element it observes. The three presenters can share setup and cleanup while keeping their own selection state. Verify button and SVG alignment through resize and mobile layouts, keyboard activation and closing, focus return, and last-district highlighting across the maps.

## OPT-006 · Reuse roster preparation across passage divisions

**Open.** Every named passage division replays seat history, builds an occupied-seat lookup, replays ministry changes and sorts the selected voters by surname. The data contains 129 named passage divisions across 84 dates and 103 distinct chamber-and-date pairs within the term. [Passage loop](app/elections/australia/victoria-2026/enacted-laws/ActPassageVotes.tsx#L43-L63) · [Roll-call preparation](app/elections/australia/victoria-2026/enacted-laws/MemberRollCall.tsx#L43-L73) · [Seat-history replay](data/seat-history.ts#L41-L64) · [Ministry replay](data/legislative-votes.ts#L152-L164)

Sort the roster once per term and reuse seat and ministry lookups for matching sitting dates within each build process. Keep each division’s recorded Ayes and Noes as the source of votes. This avoids repeated sorting and date-based replay, with actual build savings depending on worker reuse. Compare all published roll calls and tally counts before and after, including a vacancy, a party switch, a ministry change and an Act passed by voice vote. Measure build time and memory before adopting a cache for historical lookups.
