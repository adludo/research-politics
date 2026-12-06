# Legislative votes

The website reads the Australian member register and six term-specific vote files through [legislative-votes.ts](../../../../legislative-votes.ts). Each shared roll call stores two compact lists of member keys. Import expands those lists into the individual rows defined by [schema.sql](schema.sql).

| Table | What one row represents |
| --- | --- |
| `terms` | A parliamentary term, identified by jurisdiction and election date |
| `sources` | A parliamentary proceedings or roster source within the term |
| `members` | A member in the term roster, with a stable numeric key and a dated party affiliation history |
| `roll_calls` | A reusable roll-call ID. The JSON also holds its Aye and No key lists |
| `votes` | An individual Aye or No keyed by member ID. Generated during import |
| `divisions` | A particular motion and its referenced roll call |
| `act_passages` | A chamber's passage record for an Act, including its official proceedings locator |
| `act_divisions` | A link from an Act to a division, ordered by `position`, with `is_passage` identifying passage votes |

Use `term_id` in each join. Member keys are assigned within a term and stay fixed when roster rows are reordered. Act IDs join to the Act catalog in [legislation.json](../victoria-2026/legislation.json) under the term's jurisdiction. Store the vote tables for each election interval in the edition that lists the corresponding Acts. Use the preceding term’s election date in the key, such as `AU-VIC:2022-11-26` for the Acts listed with Victoria 2026. Reuse a roll call only if both sets of member keys match. A member outside both lists has no recorded vote. A chamber passage row can have zero named divisions.

## Australian member register

Add each person once to [members.json](../../members.json) with a unique Australian `member_id`. Use the same ID for that person across jurisdictions and terms. Append each term to the person’s `terms` array and retain those records after they leave office. Profiles use only `member_id`. Roll calls still resolve votes by `term_id` and `member_key`, so different terms can use the same numeric keys.

Within each term, record `party_affiliations` in ascending order by `effective_on`. Include the initial affiliation and any subsequent changes, with a `party_id` and a `source_url` for each entry. The register currently contains Victoria’s 60th Parliament. Its affiliation dates and party IDs follow the [Victorian 2022 seat history](../victoria-2022/seat-history.json), which also records when members left office.

## Ministry records

Store the term’s ministry roster in the edition’s [legislative-ministries.json](../victoria-2026/legislative-ministries.json) using its `term_id` from `terms.json`. List membership changes in ascending date order. The first record's `add` list establishes the initial roster. Each later record adds or removes IDs from the Australian member register for that term and includes a source for the change. The Act page uses the roster in effect on the sitting date.

## Import into PostgreSQL or Supabase

Run from the repository root using a connection with permission to create the `legislative_votes` schema. This initial import loads the schema and all eight tables in one transaction. The website does not require a database connection.

```sh
python3 - <<'PY'
import json
import os
import subprocess
from pathlib import Path

directory = Path('data/elections/australia/victoria/victoria-2026/legislative-votes')
member_path = Path('data/elections/australia/members.json')
schema_path = Path('data/elections/australia/victoria/legislative-votes/schema.sql')
tables = ('terms', 'sources', 'members', 'roll_calls', 'divisions',
          'act_passages', 'act_divisions')
delimiter = '$vote_data$'
term_ids = {term['term_id'] for term in json.loads((directory / 'terms.json').read_text())}

def json_literal(table):
    if table == 'members':
        members = json.loads(member_path.read_text())
        rows = json.dumps([
            {**term, 'member_id': member['member_id'], 'name': member['name']}
            for member in members
            for term in member['terms']
            if term['term_id'] in term_ids
        ])
    else:
        rows = (directory / f'{table}.json').read_text()
    if delimiter in rows:
        raise ValueError(f'Unexpected SQL delimiter in {table}.json')
    return f'{delimiter}{rows}{delimiter}::jsonb'

statements = [
    f'INSERT INTO legislative_votes.{table}\n'
    f'SELECT * FROM jsonb_populate_recordset(NULL::legislative_votes.{table},'
    f'{json_literal(table)});'
    for table in tables
]
statements.append(f"""
INSERT INTO legislative_votes.votes (term_id, roll_call_id, member_id, vote)
SELECT r.term_id, r.roll_call_id, m.member_id, ballot.vote
FROM jsonb_to_recordset({json_literal('roll_calls')})
    AS r(term_id text, roll_call_id text, ayes integer[], noes integer[])
CROSS JOIN LATERAL (
    SELECT unnest(r.ayes) AS member_key, 'aye' AS vote
    UNION ALL
    SELECT unnest(r.noes), 'no'
) AS ballot
LEFT JOIN legislative_votes.members AS m
    ON m.term_id = r.term_id AND m.member_key = ballot.member_key;
""")

subprocess.run(
    ['psql', os.environ['DATABASE_URL'], '-X', '-v', 'ON_ERROR_STOP=1',
     '--single-transaction', '-f', str(schema_path), '-f', '-'],
    input='\n'.join(statements), text=True, check=True,
)
PY
```

To check the import, this query returns the named passage votes recorded for Victorian Act `2024-36`.

```sql
SELECT d.chamber, d.sitting_on, d.stage,
       count(*) FILTER (WHERE v.vote = 'aye') AS ayes,
       count(*) FILTER (WHERE v.vote = 'no') AS noes
FROM legislative_votes.act_divisions AS a
JOIN legislative_votes.divisions AS d USING (term_id, division_id)
JOIN legislative_votes.votes AS v USING (term_id, roll_call_id)
WHERE a.term_id = 'AU-VIC:2022-11-26' AND a.act_id = '2024-36' AND a.is_passage
GROUP BY a.position, d.chamber, d.sitting_on, d.stage
ORDER BY a.position;
```
