"use client";

import { useState, useEffect } from "react";
import { Table, Plus, Trash2, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TableCell {
  id: string;
  content: string;
}

interface TableRow {
  id: string;
  cells: TableCell[];
}

interface TableData {
  rows: TableRow[];
  columns: number;
}

interface TableBlockProps {
  block: {
    id: string;
    type: string;
    data?: TableData;
    created_at: string;
    updated_at: string;
  };
  onChange: (blockId: string, updates: any) => void;
  onDelete: (blockId: string) => void;
  onFocus: () => void;
  isActive: boolean;
}

export function TableBlock({
  block,
  onChange,
  onDelete,
  onFocus,
  isActive,
}: TableBlockProps) {
  const [tableData, setTableData] = useState<TableData>(
    block.data || {
      rows: [
        {
          id: crypto.randomUUID(),
          cells: [
            { id: crypto.randomUUID(), content: "Header 1" },
            { id: crypto.randomUUID(), content: "Header 2" },
          ],
        },
        {
          id: crypto.randomUUID(),
          cells: [
            { id: crypto.randomUUID(), content: "" },
            { id: crypto.randomUUID(), content: "" },
          ],
        },
      ],
      columns: 2,
    }
  );

  useEffect(() => {
    if (block.data) {
      setTableData(block.data);
    }
  }, [block.data]);

  const handleCellChange = (
    rowIndex: number,
    cellIndex: number,
    content: string
  ) => {
    const newTableData = {
      ...tableData,
      rows: tableData.rows.map((row, rIdx) => {
        if (rIdx === rowIndex) {
          return {
            ...row,
            cells: row.cells.map((cell, cIdx) => {
              if (cIdx === cellIndex) {
                return { ...cell, content };
              }
              return cell;
            }),
          };
        }
        return row;
      }),
    };

    setTableData(newTableData);
    onChange(block.id, {
      data: newTableData,
      updated_at: new Date().toISOString(),
    });
  };

  const addRow = () => {
    const newRow: TableRow = {
      id: crypto.randomUUID(),
      cells: Array.from({ length: tableData.columns }, () => ({
        id: crypto.randomUUID(),
        content: "",
      })),
    };

    const newTableData = {
      ...tableData,
      rows: [...tableData.rows, newRow],
    };

    setTableData(newTableData);
    onChange(block.id, {
      data: newTableData,
      updated_at: new Date().toISOString(),
    });
  };

  const addColumn = () => {
    const newTableData = {
      ...tableData,
      columns: tableData.columns + 1,
      rows: tableData.rows.map((row) => ({
        ...row,
        cells: [...row.cells, { id: crypto.randomUUID(), content: "" }],
      })),
    };

    setTableData(newTableData);
    onChange(block.id, {
      data: newTableData,
      updated_at: new Date().toISOString(),
    });
  };

  const deleteRow = (rowIndex: number) => {
    if (tableData.rows.length <= 1) return;

    const newTableData = {
      ...tableData,
      rows: tableData.rows.filter((_, idx) => idx !== rowIndex),
    };

    setTableData(newTableData);
    onChange(block.id, {
      data: newTableData,
      updated_at: new Date().toISOString(),
    });
  };

  const deleteColumn = (columnIndex: number) => {
    if (tableData.columns <= 1) return;

    const newTableData = {
      ...tableData,
      columns: tableData.columns - 1,
      rows: tableData.rows.map((row) => ({
        ...row,
        cells: row.cells.filter((_, idx) => idx !== columnIndex),
      })),
    };

    setTableData(newTableData);
    onChange(block.id, {
      data: newTableData,
      updated_at: new Date().toISOString(),
    });
  };

  return (
    <div
      className={`group relative py-4 ${
        isActive ? "ring-2 ring-primary/20 rounded-lg" : ""
      }`}
    >
      <div className="flex items-center gap-2 mb-3">
        <Table className="w-4 h-4 text-muted-foreground" />
        <span className="text-sm font-medium">Table</span>
        <div className="flex gap-1 ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            size="sm"
            variant="ghost"
            onClick={addRow}
            className="h-7 px-2"
          >
            <Plus className="w-3 h-3 mr-1" />
            Row
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={addColumn}
            className="h-7 px-2"
          >
            <Plus className="w-3 h-3 mr-1" />
            Column
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => onDelete(block.id)}
            className="h-7 px-2 text-destructive hover:text-destructive"
          >
            <Trash2 className="w-3 h-3" />
          </Button>
        </div>
      </div>

      <div className="border border-border rounded-lg overflow-hidden">
        <table className="w-full">
          <tbody>
            {tableData.rows.map((row, rowIndex) => (
              <tr key={row.id} className="group/row">
                {row.cells.map((cell, cellIndex) => (
                  <td
                    key={cell.id}
                    className="border-r border-border last:border-r-0 relative"
                  >
                    <textarea
                      value={cell.content}
                      onChange={(e) =>
                        handleCellChange(rowIndex, cellIndex, e.target.value)
                      }
                      onFocus={onFocus}
                      placeholder={
                        rowIndex === 0
                          ? `Header ${cellIndex + 1}`
                          : "Cell content"
                      }
                      className={`w-full p-3 bg-transparent border-none outline-none resize-none ${
                        rowIndex === 0 ? "font-medium" : ""
                      } placeholder:text-muted-foreground`}
                      rows={1}
                      onInput={(e) => {
                        const target = e.target as HTMLTextAreaElement;
                        target.style.height = "auto";
                        target.style.height = target.scrollHeight + "px";
                      }}
                    />

                    {/* Column delete button */}
                    {tableData.columns > 1 && (
                      <button
                        onClick={() => deleteColumn(cellIndex)}
                        className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-destructive/10 rounded"
                        title="Delete column"
                      >
                        <Trash2 className="w-3 h-3 text-destructive" />
                      </button>
                    )}
                  </td>
                ))}

                {/* Row controls */}
                <td className="w-8 border-l border-border bg-muted/50">
                  <div className="flex flex-col items-center gap-1 p-1 opacity-0 group-hover/row:opacity-100 transition-opacity">
                    <GripVertical className="w-3 h-3 text-muted-foreground" />
                    {tableData.rows.length > 1 && (
                      <button
                        onClick={() => deleteRow(rowIndex)}
                        className="p-1 hover:bg-destructive/10 rounded"
                        title="Delete row"
                      >
                        <Trash2 className="w-3 h-3 text-destructive" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
