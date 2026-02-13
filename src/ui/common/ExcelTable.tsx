import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { ChevronUp, ChevronDown, Download, Search, FileSpreadsheet, MoreVertical, Maximize2, Minimize2, Plus, Minus } from 'lucide-react';
import { cn } from '../../core/utils';
import EmptyState from '../base/EmptyState';

export interface Column<T> {
  header: string;
  accessor: (row: T) => React.ReactNode;
  accessorKey?: keyof T | string;
  sortKey?: keyof T | string;
  width?: string;
  className?: string;
  isEditable?: boolean;
  footer?: (data: T[]) => React.ReactNode;
}

interface ExcelTableProps<T> {
  columns: Column<T>[];
  data: T[];
  title?: string;
  colorTheme?: 'blue' | 'green' | 'orange' | 'indigo';
  onExport?: () => void;
  showSearch?: boolean;
  onRowClick?: (row: T) => void;
  onRowDoubleClick?: (row: T) => void;
  onOrderChange?: (reorderedData: T[]) => void;
  onCellUpdate?: (rowIndex: number, accessorKey: string, value: any) => void | Promise<void>;
}

function ExcelTable<T>({ columns, data, title, colorTheme = 'blue', onExport, showSearch = true, onRowClick, onRowDoubleClick, onOrderChange, onCellUpdate }: ExcelTableProps<T>) {
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  const [internalSearch, setInternalSearch] = useState('');
  const [isZoomed, setIsZoomed] = useState(false);
  const [focusedCell, setFocusedCell] = useState<{ row: number; col: number } | null>({ row: 0, col: 0 });
  const tableRef = useRef<HTMLDivElement>(null);

  const [columnWidths, setColumnWidths] = useState<Record<number, number>>({});
  const [zoomLevel, setZoomLevel] = useState(1);
  const resizingRef = useRef<{ colIndex: number; startX: number; startWidth: number } | null>(null);

  const dragItem = useRef<number | null>(null);
  const dragOverItem = useRef<number | null>(null);

  const [editingCell, setEditingCell] = useState<{ row: number; col: number } | null>(null);
  const [editValue, setEditValue] = useState<any>('');

  const themes = {
    blue: { accent: 'bg-blue-600', border: 'border-blue-200', text: 'text-blue-600', sub: 'bg-blue-50/50' },
    green: { accent: 'bg-emerald-600', border: 'border-emerald-200', text: 'text-emerald-600', sub: 'bg-emerald-50/50' },
    orange: { accent: 'bg-orange-600', border: 'border-orange-200', text: 'text-orange-600', sub: 'bg-orange-50/50' },
    indigo: { accent: 'bg-indigo-600', border: 'border-indigo-200', text: 'text-indigo-600', sub: 'bg-indigo-50/50' },
  };

  const currentTheme = themes[colorTheme];

  const processedData = useMemo(() => {
    let items = [...data];
    if (internalSearch) {
      const term = internalSearch.toLowerCase();
      items = items.filter(item =>
        Object.values(item as any).some(val => String(val).toLowerCase().includes(term))
      );
    }
    if (sortConfig) {
      items.sort((a: any, b: any) => {
        const aVal = a[sortConfig.key];
        const bVal = b[sortConfig.key];
        return sortConfig.direction === 'asc'
          ? (aVal > bVal ? 1 : -1)
          : (aVal < bVal ? 1 : -1);
      });
    }
    return items;
  }, [data, sortConfig, internalSearch]);

  const [orderedData, setOrderedData] = useState<T[]>(processedData);
  useEffect(() => { setOrderedData(processedData) }, [processedData]);

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig?.key === key && sortConfig.direction === 'asc') direction = 'desc';
    setSortConfig({ key, direction });
  };

  const handleMouseDown = useCallback((e: React.MouseEvent, colIndex: number) => {
    e.preventDefault();
    e.stopPropagation();
    const th = (e.target as HTMLElement).parentElement as HTMLTableCellElement;
    resizingRef.current = {
      colIndex,
      startX: e.clientX,
      startWidth: th.offsetWidth,
    };
    document.body.style.cursor = 'col-resize';
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!resizingRef.current) return;
    const { colIndex, startX, startWidth } = resizingRef.current;
    const newWidth = startWidth + (e.clientX - startX);
    if (newWidth > 40) {
      setColumnWidths(prev => ({ ...prev, [colIndex]: newWidth }));
    }
  }, []);

  const handleMouseUp = useCallback(() => {
    resizingRef.current = null;
    document.body.style.cursor = '';
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', handleMouseUp);
  }, []);

  const handleDragStart = (e: React.DragEvent<HTMLTableRowElement>, index: number) => {
    dragItem.current = index;
    const target = e.currentTarget;
    setTimeout(() => target.classList.add('opacity-50'), 0);
  };
  const handleDragEnter = (_e: React.DragEvent<HTMLTableRowElement>, index: number) => {
    dragOverItem.current = index;
  };
  const handleDragEnd = (e: React.DragEvent<HTMLTableRowElement>) => {
    e.currentTarget.classList.remove('opacity-50');
    dragItem.current = null;
    dragOverItem.current = null;
  };
  const handleDrop = () => {
    if (dragItem.current === null || dragOverItem.current === null || dragItem.current === dragOverItem.current) return;

    const newOrderedData = [...orderedData];
    const dragItemContent = newOrderedData.splice(dragItem.current, 1)[0];
    newOrderedData.splice(dragOverItem.current, 0, dragItemContent);
    setOrderedData(newOrderedData);
    if (onOrderChange) {
      onOrderChange(newOrderedData);
    }
  };

  const startEditing = (rowIdx: number, colIdx: number) => {
    const col = columns[colIdx];
    if (col.isEditable && onCellUpdate && col.accessorKey) {
      const row = orderedData[rowIdx];
      setEditValue((row as any)[col.accessorKey]);
      setEditingCell({ row: rowIdx, col: colIdx });
    }
  };

  const saveEdit = async () => {
    if (editingCell && onCellUpdate) {
      const { row, col } = editingCell;
      const colDef = columns[col];
      await onCellUpdate(row, colDef.accessorKey as string, editValue);
    }
    setEditingCell(null);
  };

  const handleEditInputKeyDown = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      await saveEdit();
      if (editingCell) {
        const nextRow = Math.min(orderedData.length - 1, editingCell.row + 1);
        setFocusedCell({ row: nextRow, col: editingCell.col });
      }
    } else if (e.key === 'Escape') {
      setEditingCell(null);
    }
  };

  useEffect(() => {
    const tableEl = tableRef.current;
    if (!tableEl) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!focusedCell || editingCell) return;
      const { row, col } = focusedCell;

      const moveFocus = (r: number, c: number) => {
        setFocusedCell({ row: r, col: c });
        const cell = tableEl.querySelector(`[data-row-index='${r}'][data-col-index='${c}']`);
        cell?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      };

      switch (e.key) {
        case 'ArrowUp': e.preventDefault(); moveFocus(Math.max(0, row - 1), col); break;
        case 'ArrowDown': e.preventDefault(); moveFocus(Math.min(orderedData.length - 1, row + 1), col); break;
        case 'ArrowLeft': e.preventDefault(); moveFocus(row, Math.max(0, col - 1)); break;
        case 'ArrowRight': e.preventDefault(); moveFocus(row, Math.min(columns.length - 1, col + 1)); break;
        case 'Enter':
          e.preventDefault();
          if (columns[col]?.isEditable) {
            startEditing(row, col);
          } else if (onRowDoubleClick) {
            onRowDoubleClick(orderedData[row]);
          } else {
            moveFocus(Math.min(orderedData.length - 1, row + 1), col);
          }
          break;
        case 'Tab': {
          e.preventDefault();
          let nextRow = row, nextCol = col;
          if (e.shiftKey) {
            if (col > 0) nextCol--; else if (row > 0) { nextRow--; nextCol = columns.length - 1; }
          } else {
            if (col < columns.length - 1) nextCol++; else if (row < orderedData.length - 1) { nextRow++; nextCol = 0; }
          }
          moveFocus(nextRow, nextCol);
          break;
        }
      }
    };

    tableEl.addEventListener('keydown', handleKeyDown);
    return () => tableEl.removeEventListener('keydown', handleKeyDown);
  }, [focusedCell, orderedData, columns.length, onRowDoubleClick, editingCell]);

  return (
    <div className={cn("w-full flex flex-col gap-2 transition-all duration-300", isZoomed && "fixed inset-2 md:inset-4 z-[100] bg-white dark:bg-slate-950 p-2 md:p-4")}>
      <div className="flex flex-col sm:flex-row justify-between items-center gap-2 px-1">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          {title && (
            <h3 className="text-[10px] font-black text-gray-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <span className={cn("w-1.5 h-4 rounded-none", currentTheme.accent)}></span>
              {title}
            </h3>
          )}
          <div className="flex items-center gap-1">
            <button onClick={() => setIsZoomed(!isZoomed)} className="p-1.5 text-gray-400 hover:text-blue-500 transition-colors">
              {isZoomed ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            </button>
            <button onClick={() => setZoomLevel(z => Math.max(0.7, z - 0.1))} className="p-1 text-gray-400 hover:text-blue-500"><Minus size={12} /></button>
            <span className="text-[10px] w-10 text-center font-mono font-bold text-gray-500">{Math.round(zoomLevel * 100)}%</span>
            <button onClick={() => setZoomLevel(z => Math.min(1.5, z + 0.1))} className="p-1 text-gray-400 hover:text-blue-500"><Plus size={12} /></button>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto flex-1 justify-end">
          {showSearch && (
            <div className="relative flex-1 sm:max-w-xs group">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
              <input
                type="text"
                placeholder="بحث سريع في الجدول..."
                value={internalSearch}
                onChange={(e) => setInternalSearch(e.target.value)}
                className="w-full pr-9 pl-3 py-2 bg-white dark:bg-slate-900 border-2 border-gray-100 dark:border-slate-800 rounded-none text-[11px] font-bold outline-none focus:border-blue-500/50 transition-all"
              />
            </div>
          )}
          {onExport && (
            <button onClick={onExport} className="p-2 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 border border-emerald-100 dark:border-emerald-900/30 hover:bg-emerald-600 hover:text-white transition-all">
              <FileSpreadsheet size={16} />
            </button>
          )}
        </div>
      </div>

      <div className="border-2 border-gray-100 dark:border-slate-800 shadow-sm bg-white dark:bg-slate-900 overflow-hidden rounded-none">
        <div ref={tableRef} tabIndex={-1} className="overflow-auto custom-scrollbar outline-none">
          <table style={{ fontSize: `${zoomLevel * 11}px` }} className="w-full text-right border-collapse table-auto min-w-[800px] md:text-base text-[11px]">
            <thead>
              <tr className="bg-gray-50 dark:bg-slate-800/80 border-b-2 border-gray-200 dark:border-slate-700">
                <th className="w-10 p-2 text-[9px] text-gray-400 font-black border-r border-gray-200 dark:border-slate-700">#</th>
                {columns.map((col, idx) => (
                  <th
                    key={idx}
                    style={{ width: columnWidths[idx] ? `${columnWidths[idx]}px` : col.width }}
                    onClick={() => col.sortKey && handleSort(col.sortKey as string)}
                    className={cn(
                      "group p-2 md:p-4 text-[10px] md:text-sm font-black uppercase text-gray-600 dark:text-slate-300 border-r border-gray-200 dark:border-slate-700 relative",
                      col.sortKey ? "cursor-pointer hover:bg-gray-100 dark:hover:bg-slate-700" : "",
                      col.width || ''
                    )}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span>{col.header}</span>
                      {col.sortKey && <MoreVertical size={10} className="opacity-30" />}
                    </div>
                    <div onMouseDown={(e) => handleMouseDown(e, idx)} className="absolute top-0 right-0 h-full w-1.5 cursor-col-resize group-hover:bg-blue-300/30 transition-colors" />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orderedData.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + 1}><EmptyState title="لا توجد بيانات" description="لم يتم العثور على سجلات مطابقة لمعايير البحث الحالية." /></td>
                </tr>
              ) : (
                orderedData.map((row, rowIdx) => (
                  <tr
                    key={(row as any).id || rowIdx}
                    draggable={!!onOrderChange}
                    onDragStart={e => handleDragStart(e, rowIdx)}
                    onDragEnter={e => handleDragEnter(e, rowIdx)}
                    onDragEnd={handleDragEnd}
                    onDrop={handleDrop}
                    onDragOver={e => e.preventDefault()}
                    className={cn(
                      "transition-colors group border-b border-gray-100 dark:border-slate-800",
                      onRowClick ? "cursor-pointer" : "",
                      !!onOrderChange && "cursor-grab",
                      "hover:bg-blue-50/50 dark:hover:bg-blue-900/10"
                    )}
                  >
                    <td className="p-2 md:p-4 text-[10px] md:text-sm text-gray-400 font-mono text-center border-r border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-800/20">{rowIdx + 1}</td>
                    {columns.map((col, colIdx) => {
                      const isEditing = editingCell?.row === rowIdx && editingCell?.col === colIdx;
                      return (
                        <td
                          key={colIdx}
                          data-row-index={rowIdx} data-col-index={colIdx}
                          onClick={(e) => { e.stopPropagation(); onRowClick?.(row); setFocusedCell({ row: rowIdx, col: colIdx }); }}
                          onDoubleClick={() => { onRowDoubleClick?.(row); if (col.isEditable) startEditing(rowIdx, colIdx); }}
                          className={cn(
                            "p-0 text-[11px] border-r border-gray-100 dark:border-slate-800 transition-all cursor-cell relative",
                            focusedCell?.row === rowIdx && focusedCell?.col === colIdx && !isEditing ? "outline-2 outline -outline-offset-2 outline-blue-600 dark:outline-blue-400 bg-blue-50/50 dark:bg-blue-900/20" : "",
                            col.className || ''
                          )}
                        >
                          {isEditing ? (
                            <input
                              type="text"
                              value={editValue}
                              autoFocus
                              onChange={(e) => setEditValue(e.target.value)}
                              onBlur={saveEdit}
                              onKeyDown={handleEditInputKeyDown}
                              className={cn("w-full h-full bg-blue-100/50 dark:bg-blue-900/30 outline-none border-2 border-blue-600 p-2 md:p-4", col.className)}
                            />
                          ) : (
                            <div className="p-2 md:p-4">{col.accessor(row)}</div>
                          )}
                        </td>
                      )
                    })}
                  </tr>
                ))
              )}
            </tbody>
            {columns.some(c => c.footer) && (
              <tfoot className="border-t-2 border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50">
                <tr>
                  <td className="p-2 border-r border-gray-200 dark:border-slate-700"></td>
                  {columns.map((col, idx) => (
                    <td key={idx} className={cn("p-2 text-[11px] font-black border-r border-gray-200 dark:border-slate-700", col.className)}>
                      {col.footer ? col.footer(orderedData) : ''}
                    </td>
                  ))}
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
}

export default ExcelTable;