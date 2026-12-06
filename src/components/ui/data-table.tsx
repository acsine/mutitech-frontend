"use client";

import { ArrowDown, ArrowUp, ArrowUpDown, Download } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { exportRowsToCsv } from "@/lib/export-csv";

export type DataTableColumn<T> = {
  id: string;
  header: string;
  accessor: (row: T) => string;
  cell?: (row: T) => ReactNode;
  sortable?: boolean;
  ariaLabel?: string;
};

export function DataTable<T>({
  rows,
  columns,
  exportFilename,
  emptyLabel,
  getRowId,
}: {
  rows: T[];
  columns: DataTableColumn<T>[];
  exportFilename: string;
  emptyLabel: string;
  getRowId: (row: T) => string;
}) {
  const [sortCol, setSortCol] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const sortedRows = useMemo(() => {
    if (!sortCol) return rows;
    const col = columns.find((c) => c.id === sortCol);
    if (!col) return rows;
    return [...rows].sort((a, b) => {
      const av = col.accessor(a).toLocaleLowerCase("fr");
      const bv = col.accessor(b).toLocaleLowerCase("fr");
      if (av === bv) return 0;
      const order = av > bv ? 1 : -1;
      return sortDir === "asc" ? order : -order;
    });
  }, [columns, rows, sortCol, sortDir]);

  const toggleSort = (colId: string, sortable?: boolean) => {
    if (!sortable) return;
    if (sortCol !== colId) {
      setSortCol(colId);
      setSortDir("asc");
      return;
    }
    setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
  };

  const allSelected =
    sortedRows.length > 0 && sortedRows.every((r) => selected.has(getRowId(r)));

  const toggleAll = () => {
    if (allSelected) {
      setSelected(new Set());
      return;
    }
    setSelected(new Set(sortedRows.map((r) => getRowId(r))));
  };

  const toggleRow = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const exportSelection = () => {
    const target =
      selected.size === 0
        ? sortedRows
        : sortedRows.filter((r) => selected.has(getRowId(r)));
    const headers = columns.map((c) => c.header);
    const lines = target.map((row) => columns.map((c) => c.accessor(row)));
    exportRowsToCsv(exportFilename, headers, lines);
  };

  if (rows.length === 0) {
    return <p className="text-sm text-muted">{emptyLabel}</p>;
  }

  const SortIcon = ({ colId, sortable }: { colId: string; sortable?: boolean }) => {
    if (!sortable) return null;
    if (sortCol !== colId)
      return <ArrowUpDown className="size-3.5 opacity-60" aria-hidden />;
    return sortDir === "asc" ? (
      <ArrowUp className="size-3.5" aria-hidden />
    ) : (
      <ArrowDown className="size-3.5" aria-hidden />
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <Button type="button" variant="secondary" onClick={exportSelection}>
          <Download className="size-4" aria-hidden />
          Exporter
        </Button>
      </div>
      <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-hairline bg-surface shadow-[var(--shadow-1)]">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-trust-soft/30 text-xs uppercase tracking-wide text-muted">
            <tr>
              <th scope="col" className="px-3 py-3">
                <input
                  type="checkbox"
                  aria-label="Tout sélectionner"
                  checked={allSelected}
                  onChange={toggleAll}
                  className="size-4 rounded border-hairline"
                />
              </th>
              {columns.map((col) => (
                <th key={col.id} scope="col" className="px-3 py-3 font-semibold">
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 text-left"
                    disabled={!col.sortable}
                    onClick={() => toggleSort(col.id, col.sortable)}
                    aria-label={col.ariaLabel ?? `Trier par ${col.header}`}
                  >
                    {col.header}
                    <SortIcon colId={col.id} sortable={col.sortable} />
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedRows.map((row) => {
              const id = getRowId(row);
              return (
                <tr key={id} className="border-t border-hairline">
                  <td className="px-3 py-3">
                    <input
                      type="checkbox"
                      aria-label={`Sélectionner la ligne ${id}`}
                      checked={selected.has(id)}
                      onChange={() => toggleRow(id)}
                      className="size-4 rounded border-hairline"
                    />
                  </td>
                  {columns.map((col) => (
                    <td key={col.id} className="px-3 py-3 text-foreground">
                      {col.cell ? col.cell(row) : col.accessor(row)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
