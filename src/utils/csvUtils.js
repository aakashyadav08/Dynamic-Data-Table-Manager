import Papa from "papaparse";
import { saveAs } from "file-saver";

// exportCSV: accepts `data` array of objects and `columns` array of column keys (in order)
export const exportCSV = (data, columns, filename = "table-data.csv") => {
  // If columns specified, map rows to include only those keys and in that order
  const rows = columns && columns.length
    ? data.map((r) => {
        const out = {};
        columns.forEach((col) => {
          out[col] = r[col] !== undefined ? r[col] : "";
        });
        return out;
      })
    : data;

  const csv = Papa.unparse(rows);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  saveAs(blob, filename);
};

export const importCSV = (file, callback) => {
  Papa.parse(file, {
    header: true,
    skipEmptyLines: true,
    complete: (results) => callback(results.data, results.errors || []),
    error: (err) => callback([], [{ message: err.message }]),
  });
};
