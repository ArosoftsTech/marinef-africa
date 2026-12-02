/**
 * CSV Export utility
 * Generates a CSV file from tabular data and triggers a browser download.
 */

/**
 * Escape a cell value for CSV (handles commas, quotes, newlines)
 */
function escapeCsv(val: unknown): string {
  const str = val == null ? '' : String(val);
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Convert an array of objects to CSV string
 */
export function objectsToCsv<T extends Record<string, any>>(
  data: T[],
  columnMap: Partial<Record<keyof T, string>>
): string {
  const headers = Object.keys(columnMap).map(key => escapeCsv(columnMap[key as keyof T]));
  const rows = data.map(item =>
    Object.keys(columnMap).map(key => escapeCsv(item[key as keyof T])).join(',')
  );
  return '\uFEFF' + headers.join(',') + '\n' + rows.join('\n');
}

/**
 * Trigger a browser download of a CSV string
 */
export function downloadCsv(csvContent: string, filename: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
