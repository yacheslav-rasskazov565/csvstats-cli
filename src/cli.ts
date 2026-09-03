#!/usr/bin/env node
import { readFileSync } from "node:fs";

import { parseCsv } from "./csv.ts";
import { formatTable, summarize } from "./stats.ts";

export interface Options {
  file: string;
  delimiter: string;
  header: boolean;
  json: boolean;
}

const USAGE = "usage: csvstats [--delimiter CHAR] [--no-header] [--json] FILE";

export function parseArgs(argv: string[]): Options {
  const opts: Options = { file: "", delimiter: ",", header: true, json: false };
  const rest: string[] = [];

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      throw new Error(USAGE);
    } else if (arg === "--no-header") {
      opts.header = false;
    } else if (arg === "--json") {
      opts.json = true;
    } else if (arg === "--delimiter" || arg === "-d") {
      const value = argv[i + 1];
      if (value === undefined || value.length !== 1) {
        throw new Error("--delimiter needs one character");
      }
      opts.delimiter = value;
      i += 1;
    } else if (arg.startsWith("--delimiter=")) {
      const value = arg.slice("--delimiter=".length);
      if (value.length !== 1) {
        throw new Error("--delimiter needs one character");
      }
      opts.delimiter = value;
    } else if (arg.startsWith("-") && arg !== "-") {
      throw new Error(`unknown flag: ${arg}`);
    } else {
      rest.push(arg);
    }
  }

  if (rest.length !== 1) throw new Error(USAGE);
  opts.file = rest[0];
  return opts;
}

export function run(
  argv: string[],
  read: (path: string) => string = (path) => readFileSync(path, "utf8"),
): number {
  let opts: Options;
  try {
    opts = parseArgs(argv);
  } catch (err) {
    process.stderr.write(`${(err as Error).message}\n`);
    return 2;
  }

  let text: string;
  try {
    text = read(opts.file);
  } catch {
    process.stderr.write(`cannot read ${opts.file}\n`);
    return 1;
  }

  const rows = parseCsv(text, opts.delimiter);
  if (rows.length === 0) {
    process.stderr.write("empty input\n");
    return 1;
  }

  const stats = summarize(rows, opts.header);
  process.stdout.write(
    opts.json ? `${JSON.stringify(stats, null, 2)}\n` : `${formatTable(stats)}\n`,
  );
  return 0;
}

if (process.argv[1]?.endsWith("cli.ts")) {
  process.exitCode = run(process.argv.slice(2));
}
