export function formatKesFull(amount: number): string {
  return `KES ${new Intl.NumberFormat('en-KE').format(Math.round(amount))}`;
}

export function formatKesMillions(amount: number): string {
  const millions = amount / 1_000_000;
  if (millions >= 1) {
    return `KES ${millions.toFixed(2)}M`;
  }
  if (amount >= 1_000) {
    return `KES ${Math.round(amount / 1_000)}K`;
  }
  return `KES ${amount}`;
}

export function exportRowsToCsv(filename: string, headers: string[], rows: Array<Array<string | number>>) {
  const escape = (val: string | number) => {
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
