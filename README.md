# csvstats-cli

Print column count, null counts and min/max for a CSV file.

```sh
node --experimental-strip-types src/cli.ts table.csv
```

Quoted fields, doubled quotes, CRLF endings and empty cells are handled; empty
cells count as nulls. Columns where every non-null value parses as a number
report numeric min/max, other columns compare as text.

Flags: `--delimiter CHAR`, `--no-header`, `--json`.

```sh
node --experimental-strip-types src/cli.ts --delimiter ';' --json zones.csv
```

Tests: `node --experimental-strip-types --test tests/`.
