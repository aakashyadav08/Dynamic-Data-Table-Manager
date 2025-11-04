import React, { useState, useMemo } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Button,
  TextField,
  IconButton,
  Box,
  TablePagination,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import SaveIcon from "@mui/icons-material/Save";
import { updateRow, deleteRow, addRow } from "../redux/tableSlice";
import ManageColumnsModal from "./ManageColumnsModal";

export default function DataTable() {
  const dispatch = useDispatch();
  const { rows, columns } = useSelector((state) => state.table);
  const [editId, setEditId] = useState(null);
  const [editData, setEditData] = useState({});
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState("asc");
  const [page, setPage] = useState(0);
  const rowsPerPage = 10;

  const handleEdit = (row) => {
    setEditId(row.id);
    setEditData(row);
  };

  const handleSave = () => {
    dispatch(updateRow({ id: editId, data: editData }));
    setEditId(null);
  };

  const handleAddRow = () => {
    dispatch(addRow({ name: "", email: "", age: 0, role: "" }));
  };

  const visibleColumns = columns.filter((c) => c.visible);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = rows.slice();
    if (q) {
      list = list.filter((r) =>
        visibleColumns.some((c) => String(r[c.key] ?? "").toLowerCase().includes(q))
      );
    }

    if (sortKey) {
      list.sort((a, b) => {
        const va = a[sortKey];
        const vb = b[sortKey];
        if (va == null && vb == null) return 0;
        if (va == null) return sortDir === "asc" ? -1 : 1;
        if (vb == null) return sortDir === "asc" ? 1 : -1;
        if (typeof va === "number" && typeof vb === "number") {
          return sortDir === "asc" ? va - vb : vb - va;
        }
        return sortDir === "asc"
          ? String(va).localeCompare(String(vb))
          : String(vb).localeCompare(String(va));
      });
    }

    return list;
  }, [rows, search, sortKey, sortDir, visibleColumns]);

  const pageRows = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <Box sx={{ padding: "20px" }}>
      <Box sx={{ display: "flex", gap: 2, alignItems: "center", mb: 2 }}>
        <Button variant="contained" onClick={handleAddRow}>
          Add Row
        </Button>
        <TextField
          size="small"
          placeholder="Global search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </Box>

      <ManageColumnsModal />

      <Table sx={{ marginTop: 2 }}>
        <TableHead>
          <TableRow>
            {visibleColumns.map((col) => (
              <TableCell
                key={col.key}
                onClick={() => {
                  if (sortKey === col.key) setSortDir(sortDir === "asc" ? "desc" : "asc");
                  else {
                    setSortKey(col.key);
                    setSortDir("asc");
                  }
                }}
                sx={{ cursor: "pointer" }}
              >
                {col.label} {sortKey === col.key ? (sortDir === "asc" ? "▲" : "▼") : ""}
              </TableCell>
            ))}
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {pageRows.map((row) => (
            <TableRow key={row.id}>
              {visibleColumns.map((col) => (
                <TableCell key={col.key} onDoubleClick={() => handleEdit(row)}>
                  {editId === row.id ? (
                    <TextField
                      variant="standard"
                      value={editData[col.key] || ""}
                      onChange={(e) =>
                        setEditData({ ...editData, [col.key]: e.target.value })
                      }
                    />
                  ) : (
                    row[col.key]
                  )}
                </TableCell>
              ))}

              <TableCell>
                {editId === row.id ? (
                  <IconButton color="success" onClick={handleSave}>
                    <SaveIcon />
                  </IconButton>
                ) : (
                  <IconButton color="primary" onClick={() => handleEdit(row)}>
                    <EditIcon />
                  </IconButton>
                )}
                <IconButton
                  color="error"
                  onClick={() => {
                    if (window.confirm("Delete this row?")) dispatch(deleteRow(row.id));
                  }}
                >
                  <DeleteIcon />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <TablePagination
        component="div"
        count={filtered.length}
        page={page}
        onPageChange={(e, newPage) => setPage(newPage)}
        rowsPerPage={rowsPerPage}
        rowsPerPageOptions={[rowsPerPage]}
      />
    </Box>
  );
}
