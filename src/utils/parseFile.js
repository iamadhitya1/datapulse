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
          const workbook = XLSX.read(data, { type: 'array', cellDates: true });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const raw = sheetToObjects(worksheet);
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
 * Real-world Excel exports (pivot tables, report downloads) often put a title
 * line — one cell, like "Details for X — Y" — on row 1, sometimes a blank row
 * after it, and the actual column headers a few rows down. Assuming row 1 is
 * always the header row turns every real column into a useless __EMPTY_N
 * placeholder. Scan the first few rows and use the first one that looks like
 * a real header row (at least 2 non-empty cells) instead.
 */
function sheetToObjects(worksheet) {
  const aoa = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });
  const nonEmptyCount = (row) => row.filter((c) => String(c).trim() !== '').length;

  const scanLimit = Math.min(aoa.length, 10);
  let headerRowIdx = 0;
  for (let i = 0; i < scanLimit; i++) {
    if (nonEmptyCount(aoa[i]) >= 2) { headerRowIdx = i; break; }
  }

  const headers = aoa[headerRowIdx].map((h, i) => (String(h).trim() !== '' ? String(h).trim() : `Column ${String.fromCharCode(65 + i)}`));
  return aoa.slice(headerRowIdx + 1)
    .filter((row) => nonEmptyCount(row) > 0)
    .map((row) => Object.fromEntries(headers.map((h, i) => [h, row[i] ?? ''])));
}

/**
 * Cleans a single cell into a number, or null if it isn't really one.
 * Requires the WHOLE cleaned cell to be a plain number, not just a leading
 * prefix of one — plain parseFloat would silently accept "50% - 60%" as 50,
 * or turn a genuinely unparseable cell like "~120"/"N/A" into a fake 0 instead
 * of correctly excluding it. Shared by column-level classification and by the
 * per-row cleanup below so the two can't silently disagree with each other.
 */
function cleanNumericCell(v) {
  if (typeof v === 'number') return v;
  // Strips $, ₹, %, and commas — ₹ matters here specifically because this
  // product's target users are Indian small businesses, whose sales/expense
  // sheets are the single most likely real-world file to hit this path.
  const cleaned = String(v).replace(/[$₹,%]/g, '').trim();
  if (!/^-?\d+(\.\d+)?$/.test(cleaned)) return null;
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? null : parsed;
}

// Date.parse is notoriously lenient — Date.parse("$800") succeeds (it misreads
// the bare number as a year) — so it can't be trusted alone to detect dates.
// Require an actual date-like shape (separators, or a month name) first.
function looksLikeDateString(s) {
  const str = String(s).trim();
  if (/^\d{1,4}[/\-.]\d{1,2}[/\-.]\d{1,4}$/.test(str)) return true;
  if (/[A-Za-z]{3,9}.*\d{4}/.test(str)) return true;
  if (/^\d{4}-\d{2}-\d{2}([T ]\d{2}:\d{2})?/.test(str)) return true;
  return false;
}

// A genuine auto-increment ID column (Order ID: 1,2,3… / S.R.No: 1,2,3…) is
// almost always a run of consecutive integers.
function looksSequential(nums) {
  if (nums.length < 3 || !nums.every(Number.isInteger)) return false;
  const sorted = [...nums].sort((a, b) => a - b);
  let consecutive = 0;
  for (let i = 1; i < sorted.length; i++) if (sorted[i] - sorted[i - 1] === 1) consecutive++;
  return consecutive / (sorted.length - 1) > 0.8;
}

// Phone/account numbers: large whole numbers, never a real metric to average.
function looksLikeIdentifierMagnitude(nums) {
  return nums.every((n) => Number.isInteger(n) && Math.abs(n) >= 10_000_000);
}

/**
 * The Intelligence Engine:
 * Cleans data, detects types, and suppresses outliers for maximum accuracy.
 */
export function processData(raw) {
  if (!raw || raw.length === 0) throw new Error('The file appears to be empty.');

  // Excel date cells arrive as JS Date objects (via cellDates: true) rather than
  // strings — normalize to a plain YYYY-MM-DD string so labels/grouping/date
  // detection all see one consistent shape instead of a verbose Date.toString().
  raw = raw.map((row) => {
    const out = { ...row };
    for (const k in out) {
      if (out[k] instanceof Date) out[k] = out[k].toISOString().slice(0, 10);
    }
    return out;
  });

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
    const numericVals = values.map(cleanNumericCell).filter((v) => v !== null);

    // 2. Date Detection (must run before numeric classification — parseFloat("01-06-2026")
    // silently reads the leading "01" as 1, which would otherwise misclassify dates as numbers)
    const isDate = values.every((v) => typeof v !== 'number') &&
      (values.filter((v) => looksLikeDateString(v) && !isNaN(Date.parse(String(v)))).length / values.length > 0.7);

    // 3. ID Detection (Accuracy Safeguard)
    // Full uniqueness alone isn't enough — real metrics (order amounts, scores)
    // are often 100% unique too. Only treat as an ID/serial when the values also
    // look like one: a consecutive sequence (1,2,3…) or identifier-sized numbers
    // (phone/account numbers), not just "every value happens to differ."
    const uniqueCount = new Set(values.map(String)).size;
    const uniqueRatio = uniqueCount / values.length;
    const isHighlyUnique = uniqueRatio > 0.95 && numericVals.length === values.length;
    const isProbablyID = isHighlyUnique && (looksSequential(numericVals) || looksLikeIdentifierMagnitude(numericVals));

    // 4. Classification Logic
    const isNumeric = !isDate && (numericVals.length / values.length > 0.7) && !isProbablyID;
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

  // Re-map rows with cleaned numeric data for visualization. A cell that fails
  // to clean becomes null (genuinely missing), not 0 — coercing "~120" or "N/A"
  // to 0 would silently corrupt every chart/sum built from this column with a
  // fake reading instead of correctly leaving it out.
  const cleanedRows = data.map((row) => {
    const out = { ...row };
    numericCols.forEach(({ col }) => {
      out[col] = cleanNumericCell(row[col]);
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