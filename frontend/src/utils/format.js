export const formatINR = (value) =>
  `₹${Number(value || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export const formatCompactINR = (value) => {
  const num = Number(value || 0);
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)}Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(2)}L`;
  if (num >= 1000) {
    return `₹${num.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
  }
  return `₹${num.toFixed(2)}`;
};

export const splitGST = (grossAmount, rate = 0.18) => {
  const grandTotal = Number(grossAmount) || 0;
  const gstAmount = Number((grandTotal - grandTotal / (1 + rate)).toFixed(2));
  const taxableValue = Number((grandTotal - gstAmount).toFixed(2));
  return { grandTotal, gstAmount, taxableValue };
};

export const exportToCSV = (filename, headers, rows) => {
  const escape = (val) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [
    headers.map(escape).join(','),
    ...rows.map((row) => row.map(escape).join(',')),
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
