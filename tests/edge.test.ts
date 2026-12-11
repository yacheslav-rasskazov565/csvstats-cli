import test from "node:test";
import assert from "node:assert/strict";

import { parseCsv } from "../src/csv.ts";
import { summarize } from "../src/stats.ts";
import { parseArgs } from "../src/cli.ts";

test("splits on a custom delimiter", () => {
  assert.deepEqual(parseCsv("a;b\n1;2\n", ";"), [["a", "b"], ["1", "2"]]);
});

test("accepts the --delimiter= form", () => {
  assert.equal(parseArgs(["--delimiter=|", "t.csv"]).delimiter, "|");
});

test("treats whitespace-only cells as nulls", () => {
  const [ttl] = summarize(parseCsv("ttl\n  \n9\n"), true);
  assert.equal(ttl.nulls, 1);
  assert.equal(ttl.max, "9");
});
