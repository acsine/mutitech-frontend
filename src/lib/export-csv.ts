/** Exporte des lignes tabulaires en CSV côté navigateur (sans données fictives). */
export function exportRowsToCsv(
  filename: string,
  headers: string[],
  rows: string[][],
): void {
  const escape = (cell: string) => `"${cell.replace(/"/g, '""')}"`;
  const lines = [
    headers.map(escape).join(","),
    ...rows.map((r) => r.map(escape).join(",")),
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}
