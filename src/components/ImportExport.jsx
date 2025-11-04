import React from "react";
import { Button } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { setRows } from "../redux/tableSlice";
import { exportCSV, importCSV } from "../utils/csvUtils";
import { nanoid } from "@reduxjs/toolkit";

export default function ImportExport() {
  const dispatch = useDispatch();
  const rows = useSelector((state) => state.table.rows);
  const columns = useSelector((s) => s.table.columns);

  const handleImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    importCSV(file, (data, errors) => {
      if (errors && errors.length) {
        console.error("CSV parse errors:", errors);
        window.alert("CSV parse errors occurred — check console for details.");
        return;
      }

      try {
        // Basic validation: ensure parsed rows contain at least one of the known column keys
        const expectedKeys = new Set(columns.map((c) => c.key));
        const headerKeys = Object.keys(data[0] || {});
        const hasAny = headerKeys.some((k) => expectedKeys.has(k));
        if (!hasAny) {
          window.alert(
            "Invalid CSV format: headers do not match expected table columns (e.g. name,email,age,role)."
          );
          return;
        }

        const normalized = data.map((r) => {
          const id = r.id?.toString().trim() || nanoid();
          const out = { id };
          // Map only known column keys (will preserve additional unknown keys but we prioritize known)
          columns.forEach((c) => {
            const raw = r[c.key];
            if (raw === undefined || raw === null) {
              out[c.key] = "";
              return;
            }
            if (c.key === "age") {
              const n = Number(String(raw).trim());
              out.age = Number.isNaN(n) ? String(raw).trim() : n;
            } else {
              out[c.key] = String(raw).trim();
            }
          });
          // Also include any extra keys from CSV to preserve data (optional)
          Object.keys(r).forEach((k) => {
            if (!out[k]) out[k] = r[k];
          });
          return out;
        });

        dispatch(setRows(normalized));
        window.alert(`Imported ${normalized.length} rows successfully.`);
      } catch (err) {
        console.error("Import failed:", err);
        window.alert("CSV import failed — see console for details.");
      }
    });

    // reset input value so same file can be re-uploaded
    e.target.value = null;
  };

  const handleExport = () => {
    // export only visible columns and include id first
    const visibleCols = columns.filter((c) => c.visible).map((c) => c.key);
    const keys = ["id", ...visibleCols.filter((k) => k !== "id")];
    exportCSV(rows, keys);
  };

  return (
    <div style={{ marginBottom: "20px", display: "flex", gap: 12, alignItems: "center" }}>
      <Button variant="outlined" onClick={handleExport}>
        Export CSV
      </Button>
      <label>
        <input type="file" accept=".csv" onChange={handleImport} style={{ display: "none" }} />
        <Button variant="outlined" component="span">
          Import CSV
        </Button>
      </label>
    </div>
  );
}
