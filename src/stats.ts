import type { Row } from "./csv.ts";

export interface ColumnStats {
  index: number;
  name: string;
  nulls: number;
  numeric: boolean;
  min: string | null;
  max: string | null;
}

const NUMERIC = /^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/;

export function summarize(rows: Row[], hasHeader: boolean): ColumnStats[] {
  const header = hasHeader && rows.length > 0 ? rows[0] : [];
  const body = hasHeader ? rows.slice(1) : rows;
  const width = Math.max(header.length, ...body.map((r) => r.length), 0);
  const stats: ColumnStats[] = [];

  for (let c = 0; c < width; c += 1) {
    const values = body
      .map((r) => (r[c] ?? "").trim())
      .filter((v) => v.length > 0);
    const nulls = body.length - values.length;
    const numeric = values.length > 0 && values.every((v) => NUMERIC.test(v));
    let min: string | null = null;
    let max: string | null = null;

    if (values.length > 0) {
      const sorted = [...values].sort(
        numeric ? (a, b) => Number(a) - Number(b) : (a, b) => a.localeCompare(b),
      );
      min = sorted[0];
      max = sorted[sorted.length - 1];
    }

    stats.push({ index: c, name: header[c] ?? `col${c + 1}`, nulls, numeric, min, max });
  }

  return stats;
}

export function formatTable(stats: ColumnStats[]): string {
  const head = ["column", "nulls", "type", "min", "max"];
  const rows = stats.map((s) => [
    s.name,
    String(s.nulls),
    s.numeric ? "number" : "text",
    s.min ?? "-",
    s.max ?? "-",
  ]);
  const widths = head.map((h, i) => Math.max(h.length, ...rows.map((r) => r[i].length)));
  const line = (cells: string[]): string =>
    cells.map((c, i) => c.padEnd(widths[i])).join("  ").trimEnd();

  return [line(head), ...rows.map(line)].join("\n");
}
