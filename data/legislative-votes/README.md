# Legislative votes

Each JSON file holds a flat array of rows for one PostgreSQL table. The filenames and field names match [schema.sql](schema.sql). The website reads the JSON files through [legislative-votes.ts](../legislative-votes.ts).

| Table | What one row represents |
| --- | --- |
| `terms` | A parliamentary term, identified by jurisdiction and election date |
| `sources` | A parliamentary proceedings or roster source within the term |
| `members` | A member in the term roster |
| `roll_calls` | A reusable roll-call ID |
| `votes` | An individual Aye or No in a roll call, keyed by member ID |
| `divisions` | A particular motion and its referenced roll call |
| `act_passages` | A chamber's passage record for an Act, including its official proceedings locator |
| `act_divisions` | A link from an Act to a division, ordered by `position`, with `is_passage` identifying passage votes |

Use `term_id` in each join. Act IDs join to the Act catalog in [legislation.json](../legislation.json) under the term's jurisdiction. More terms can be appended using their own keys, such as `AU-VIC:2026-11-28`. To record a new division, reuse a roll call only if both complete sets of member IDs match. A missing individual vote row leaves attendance and abstention unknown. A chamber passage row can have zero named divisions.

## Import into PostgreSQL or Supabase

Run from the repository root using a connection with permission to create the `legislative_votes` schema. This initial import loads the schema and all eight tables in one transaction. The website does not require a database connection.

```sh
python3 - <<'PY'
import os
import subprocess
from pathlib import Path

directory = Path('data/legislative-votes')
tables = ('terms', 'sources', 'members', 'roll_calls', 'votes',
          'divisions', 'act_passages', 'act_divisions')

statements = []
for table in tables:
    rows = (directory / f'{table}.json').read_text()
    delimiter = '$vote_data$'
    if delimiter in rows:
        raise ValueError(f'Unexpected SQL delimiter in {table}.json')
    statements.append(
        f'INSERT INTO legislative_votes.{table}\n'
        f'SELECT * FROM jsonb_populate_recordset(NULL::legislative_votes.{table},\n'
        f'{delimiter}{rows}{delimiter}::jsonb);'
    )

subprocess.run(
    ['psql', os.environ['DATABASE_URL'], '-X', '-v', 'ON_ERROR_STOP=1',
     '--single-transaction', '-f', str(directory / 'schema.sql'), '-f', '-'],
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
