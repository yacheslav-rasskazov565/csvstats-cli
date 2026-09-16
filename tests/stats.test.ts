import test from "node:test";
import assert from "node:assert/strict";

import { parseCsv } from "../src/csv.ts";
import { formatTable, summarize } from "../src/stats.ts";
import { parseArgs, run } from "../src/cli.ts";

test("keeps commas inside quoted fields", () => {
  assert.deepEqual(parseCsv('a,"b,c",d\n'), [["a", "b,c", "d"]]);
});

test("unescapes doubled quotes", () => {
  assert.deepEqual(parseCsv('"say ""hi""",x\n'), [['say "hi"', "x"]]);
});

test("handles crlf and trailing newline", () => {
  assert.deepEqual(parseCsv("a,b\r\n1,2\r\n"), [["a", "b"], ["1", "2"]]);
});

test("drops blank lines", () => {
  assert.deepEqual(parseCsv("a,b\n\n1,2\n"), [["a", "b"], ["1", "2"]]);
});

test("uses header names and counts nulls", () => {
  const rows = parseCsv("host,ttl\nns1,300\nns2,\n,60\n");
  const stats = summarize(rows, true);
  assert.equal(stats.length, 2);
  assert.equal(stats[0].name, "host");
  assert.equal(stats[0].nulls, 1);
  assert.equal(stats[1].name, "ttl");
  assert.equal(stats[1].nulls, 1);
});

test("marks numeric columns and sorts by value", () => {
  const [ttl] = summarize(parseCsv("ttl\n30\n5\n100\n"), true);
  assert.equal(ttl.numeric, true);
  assert.equal(ttl.min, "5");
  assert.equal(ttl.max, "100");
});

test("falls back to text ordering", () => {
  const [ns] = summarize(parseCsv("ns\nns10\nns2\n"), true);
  assert.equal(ns.numeric, false);
  assert.equal(ns.min, "ns10");
  assert.equal(ns.max, "ns2");
});

test("formats a padded table", () => {
  const out = formatTable(summarize(parseCsv("ttl\n1\n2\n"), true));
  const [head, body] = out.split("\n");
  assert.match(head, /^column\s+nulls\s+type\s+min\s+max$/);
  assert.match(body, /^ttl\s+0\s+number\s+1\s+2$/);
});

test("parses flags and the positional file", () => {
  const opts = parseArgs(["--delimiter", ";", "--no-header", "--json", "t.csv"]);
  assert.equal(opts.delimiter, ";");
  assert.equal(opts.header, false);
  assert.equal(opts.json, true);
  assert.equal(opts.file, "t.csv");
});

test("rejects unknown flags", () => {
  assert.throws(() => parseArgs(["--nope", "t.csv"]), /unknown flag/);
});

test("returns exit code 1 for an unreadable file", () => {
  const code = run(["missing.csv"], () => {
    throw new Error("nope");
  });
  assert.equal(code, 1);
});

test("returns exit code 1 for empty input", () => {
  assert.equal(run(["empty.csv"], () => "\n"), 1);
});
