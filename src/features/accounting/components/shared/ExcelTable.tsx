import React from 'react';

interface Column<T> {
  header: string;
  accessor: (row: T) => React.ReactNode;
  width?: string;
  className?: string; // For text-align, etc.
  footer?: (data: T[]) => React.ReactNode;
}

interface ExcelTableProps<T> {
  columns: Column<T>[];
  data: T[];
  title?: string;
  colorTheme?: 'blue' | 'green' | 'orange';
}

function ExcelTable<T>({ columns, data, title, colorTheme = 'blue' }: ExcelTableProps<T>) {

  const themeClasses = {
    blue: { header: 'bg-blue-700', subHeader: 'bg-blue-50', border: 'border-blue-200' },
    green: { header: 'bg-emerald-700', subHeader: 'bg-emerald-50', border: 'border-emerald-200' },
    orange: { header: 'bg-orange-700', subHeader: 'bg-orange-50', border: 'border-orange-200' },
  }[colorTheme];

  return (
    <div className="border border-gray-400 shadow-md bg-white overflow-hidden">
      {title && (
        <div className={`${themeClasses.header} text-white px-4 py-2 font-bold text-sm border-b border-gray-400 flex justify-between items-center`}>
          <span>{title}</span>
          <div className="flex gap-1">
            <div className="w-2 h-2 rounded-full bg-red-400"></div>
            <div className="w-2 h-2 rounded-full bg-yellow-400"></div>
            <div className="w-2 h-2 rounded-full bg-green-400"></div>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-gray-100 text-gray-700">
              <th className="w-10 border border-gray-300 p-1 text-center bg-gray-200 text-xs text-gray-500">#</th>
              {columns.map((col, idx) => (
                <th key={idx} className={`border border-gray-400 px-3 py-2 text-right font-bold ${themeClasses.subHeader} ${col.width || ''}`}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td colSpan={columns.length + 1} className="p-8 text-center text-gray-400 italic border border-gray-300">
                  لا توجد بيانات لعرضها
                </td>
              </tr>
            ) : (
              data.map((row, rowIdx) => (
                <tr key={rowIdx} className="hover:bg-yellow-50 transition-colors">
                  <td className="border border-gray-300 bg-gray-50 text-center text-xs text-gray-500 font-mono">{rowIdx + 1}</td>
                  {columns.map((col, colIdx) => (
                    <td key={colIdx} className={`border border-gray-300 px-3 py-1.5 ${col.className || ''}`}>
                      {col.accessor(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
          {/* Footer Row */}
          <tfoot className="bg-gray-50 font-bold border-t-2 border-gray-400">
            <tr>
              <td className="border border-gray-300 bg-gray-200"></td>
              {columns.map((col, idx) => (
                <td key={idx} className={`border border-gray-300 px-3 py-2 ${col.className || ''}`}>
                  {col.footer ? col.footer(data) : ''}
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

export default ExcelTable;