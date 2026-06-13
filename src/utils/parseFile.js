import Papa from 'papaparse';
import * as XLSX from 'xlsx';

/**
 * Main entry point for file parsing.
 * Supports CSV, XLSX, and XLS with automated type inference.
 */
export function parseFile(file) {
  return new Promise((resolve, reject) => {
    const ext = file.name.split('.').pop().toLowerCase();

    if (ext === 'csv') {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        dynamicTyping: true,
        complete: (results) => resolve(processData(results.data)),
        error: (err) => reject(new Error(`CSV Parse Error: ${err.message}`)),
      });
    } else if (['xlsx', 'xls'].includes(ext)) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const raw = XLSX.utils.sheet_to_json(worksheet, { defval: '' });
          resolve(processData(raw));
        } catch (err) {
          reject(new Error(`Excel Parse Error: ${err.message}`));
        }
      };
      reader.onerror = () => reject(new Error('File reading failed.'));
      reader.readAsArrayBuffer(file);
    } else {
      reject(new Error('Unsupported format. Please use CSV, XLSX, or XLS.'));
    }
  });
}

/**
 * The Intelligence Engine:
 * Cleans data, detects types, and suppresses outliers for maximum accuracy.
 */
function processData(raw) {
  if (!raw || raw.length === 0) throw new Error('The file appears to be empty.');

  // Rename __EMPTY_N keys (Excel files without headers) to Column A, B, C...
  const rawKeys = Object.keys(raw[0]);
  let emptyCount = 0;
  const keyMap = {};
  rawKeys.forEach(k => {
    keyMap[k] = /^__EMPTY/.test(k) ? `Column ${String.fromCharCode(65 + emptyCount++)}` : k;
  });
  const hasRenames = rawKeys.some(k => keyMap[k] !== k);
  const data = hasRenames
    ? raw.map(row => Object.fromEntries(rawKeys.map(k => [keyMap[k], row[k]])))
    : raw;
  const columns = rawKeys.map(k => keyMap[k]);

  const colMeta = columns.map((col) => {
    // Extract non-null values for analysis
    const values = data.map((r) => r[col]).filter((v) => v !== '' && v != null);
    
    if (values.length === 0) {
      return { col, isNumeric: false, isDate: false, isCategorical: false };
    }

    // 1. High-Precision Numeric Scrubbing
    const numericVals = values.map((v) => {
      if (typeof v === 'number') return v;
      // Aggressive Regex: Removes $, %, and commas so "1,200.50%" becomes 1200.5
      const cleaned = String(v).replace(/[$,%]/g, '');
      const parsed = parseFloat(cleaned);
      return isNaN(parsed) ? null : parsed;
    }).filter((v) => v !== null);

    // 2. ID Detection (Accuracy Safeguard)
    // If every row is unique and it's a number, it's likely a Serial/ID.
    const uniqueCount = new Set(values.map(String)).size;
    const uniqueRatio = uniqueCount / values.length;
    const isProbablyID = uniqueRatio > 0.95 && numericVals.length === values.length;

    // 3. Classification Logic
    const isNumeric = (numericVals.length / values.length > 0.7) && !isProbablyID;
    const isDate = !isNumeric && values.some((v) => !isNaN(Date.parse(String(v))));
    const isCategorical = !isNumeric && !isDate && uniqueCount <= Math.min(25, raw.length * 0.5);

    // 4. Five-Nines Math (Outlier Suppression)
    let filteredNums = [...numericVals];
    if (isNumeric && numericVals.length > 10) {
      const avg = numericVals.reduce((a, b) => a + b, 0) / numericVals.length;
      const variance = numericVals.map(x => Math.pow(x - avg, 2)).reduce((a, b) => a + b) / numericVals.length;
      const stdDev = Math.sqrt(variance);
      
      // Standard Deviation Filter: Remove values that are 3+ deviations from the mean
      // This prevents single typos from squashing chart scales.
      filteredNums = numericVals.filter(x => Math.abs(x - avg) <= stdDev * 3);
    }

    const sum = isNumeric ? filteredNums.reduce((a, b) => a + b, 0) : null;
    const avg = isNumeric ? sum / filteredNums.length : null;

    return { 
      col, isNumeric, isDate, isCategorical, uniqueCount, 
      min: isNumeric ? Math.min(...filteredNums) : null, 
      max: isNumeric ? Math.max(...filteredNums) : null, 
      sum, avg, numericVals: filteredNums 
    };
  });

  const numericCols = colMeta.filter((c) => c.isNumeric);
  const categoricalCols = colMeta.filter((c) => c.isCategorical);
  const dateCols = colMeta.filter((c) => c.isDate);

  // Re-map rows with cleaned numeric data for visualization
  const cleanedRows = data.map((row) => {
    const out = { ...row };
    numericCols.forEach(({ col }) => {
      const v = row[col];
      out[col] = typeof v === 'number' ? v : parseFloat(String(v).replace(/[$,%]/g, '')) || 0;
    });
    return out;
  });

  return { 
    rows: cleanedRows, 
    columns, 
    colMeta, 
    numericCols, 
    categoricalCols, 
    dateCols, 
    rowCount: cleanedRows.length 
  };
}

/**
 * Prepares summary data specifically for Recharts components.
 */
export function summariseData(parsed) {
  const { rows, numericCols, categoricalCols, dateCols, rowCount } = parsed;

  // Limit metrics for clarity (Top 6)
  const metrics = numericCols.slice(0, 6).map(({ col, min, max, sum, avg }) => ({
    label: formatLabel(col),
    value: avg,
    sum,
    min,
    max,
    formatted: formatNumber(avg),
  }));

  const labelCol = dateCols[0]?.col || categoricalCols[0]?.col || parsed.columns[0];

  // Logic for TimeSeries/Linear Charts
  const timeSeriesData = numericCols.length > 0
    ? rows.slice(0, 50).map((r) => {
        const obj = { label: String(r[labelCol] ?? '').slice(0, 12) };
        numericCols.slice(0, 4).forEach(({ col }) => { obj[col] = Number(r[col]) || 0; });
        return obj;
      })
    : [];

  // Logic for Bar Charts (Grouped by first categorical column)
  const barData = categoricalCols.slice(0, 1).flatMap((catCol) => {
    const numCol = numericCols[0];
    if (!numCol) return [];
    const grouped = {};
    rows.forEach((r) => {
      const k = String(r[catCol.col] ?? 'Unknown');
      grouped[k] = (grouped[k] || 0) + (Number(r[numCol.col]) || 0);
    });
    return Object.entries(grouped)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, value]) => ({ 
        name: name.slice(0, 16), 
        value: Math.round(value * 100) / 100 
      }));
  });

  // Logic for Pie/Donut Charts
  const pieData = categoricalCols.slice(0, 1).flatMap((catCol) => {
    const numCol = numericCols[1] || numericCols[0];
    if (!numCol) return [];
    const grouped = {};
    rows.forEach((r) => {
      const k = String(r[catCol.col] ?? 'Unknown');
      grouped[k] = (grouped[k] || 0) + (Number(r[numCol.col]) || 0);
    });
    const entries = Object.entries(grouped).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const total = entries.reduce((s, [, v]) => s + v, 0);
    return entries.map(([name, value]) => ({
      name: name.slice(0, 14), 
      value: Math.round(value * 100) / 100,
      pct: total > 0 ? Math.round((value / total) * 100) : 0,
    }));
  });

  // Logic for Scatter Plots
  const scatterData = numericCols.length >= 2
    ? rows.slice(0, 80).map((r) => ({
        x: Math.round((Number(r[numericCols[0].col]) || 0) * 100) / 100,
        y: Math.round((Number(r[numericCols[1].col]) || 0) * 100) / 100,
        label: String(r[labelCol] ?? '').slice(0, 10),
      }))
    : [];

  return { 
    metrics, 
    timeSeriesData, 
    barData, 
    pieData, 
    scatterData, 
    numericCols, 
    categoricalCols, 
    dateCols, 
    rowCount, 
    labelCol 
  };
}

/**
 * Utility: Pretty-print column names
 */
export function formatLabel(str) {
  if (!str) return '';
  return str.replace(/[_-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()).trim();
}

/**
 * Utility: Standardize number formatting (1.2K, 3.4M)
 */
function formatNumber(n) {
  if (n == null) return '—';
  const absN = Math.abs(n);
  if (absN >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (absN >= 1_000) return (n / 1_000).toFixed(1) + 'K';
  return (Math.round(n * 100) / 100).toLocaleString();
}