import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ArrowUpDown, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useMemo } from "react";

export interface DataTableColumn<T> {
  key: string;
  header: string;
  render?: (row: T) => React.ReactNode;
  sortable?: boolean;
  align?: "left" | "center" | "right";
}

interface RowAction<T> {
  label: string;
  onClick: (row: T) => void;
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  rowActions?: RowAction<T>[];
  emptyMessage?: string;
  emptyCta?: { label: string; onClick: () => void };
  className?: string;
}

function DataTable<T extends Record<string, any>>({
  columns,
  data,
  rowActions,
  emptyMessage = "No data matches your filters",
  emptyCta,
  className,
}: DataTableProps<T>) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const sorted = useMemo(() => {
    if (!sortKey) return data;
    return [...data].sort((a, b) => {
      const av = a[sortKey], bv = b[sortKey];
      const cmp = typeof av === "number" ? av - bv : String(av).localeCompare(String(bv));
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [data, sortKey, sortDir]);

  const hasActions = rowActions && rowActions.length > 0;

  if (data.length === 0) {
    return (
      <div className={cn("bg-surface-raised border border-surface-border rounded-lg p-section text-center", className)}>
        <p className="text-body text-text-token-secondary">{emptyMessage}</p>
        {emptyCta && (
          <Button className="mt-4" size="sm" onClick={emptyCta.onClick}>{emptyCta.label}</Button>
        )}
      </div>
    );
  }

  return (
    <div className={cn("bg-surface-raised border border-surface-border rounded-lg overflow-hidden", className)}>
      <Table>
        <TableHeader className="sticky top-0 bg-surface-raised z-10">
          <TableRow className="border-surface-border hover:bg-transparent">
            {columns.map((col) => {
              const alignClass = col.align === "center" ? "text-center" : col.align === "right" ? "text-right" : "text-left";
              return (
                <TableHead key={col.key} className={cn("text-micro text-text-token-secondary px-4", alignClass)}>
                  {col.sortable ? (
                    <button
                      className={cn(
                        "inline-flex items-center gap-1 hover:text-text-token-primary transition-colors",
                        col.align === "center" && "mx-auto",
                        col.align === "right" && "ml-auto",
                      )}
                      onClick={() => handleSort(col.key)}
                    >
                      {col.header}
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  ) : col.header}
                </TableHead>
              );
            })}
            {hasActions && <TableHead className="w-10" />}
          </TableRow>
        </TableHeader>
        <TableBody>
          {sorted.map((row, i) => (
            <TableRow key={i} className="border-surface-border hover:bg-surface-overlay/50 transition-colors">
              {columns.map((col) => {
                const alignClass = col.align === "center" ? "text-center" : col.align === "right" ? "text-right" : "text-left";
                return (
                  <TableCell key={col.key} className={cn("text-body px-4", alignClass)}>
                    {col.render ? col.render(row) : row[col.key]}
                  </TableCell>
                );
              })}
              {hasActions && (
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="bg-surface-overlay border-surface-border">
                      {rowActions!.map((action) => (
                        <DropdownMenuItem key={action.label} onClick={() => action.onClick(row)}>
                          {action.label}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export default DataTable;
