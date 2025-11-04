import { createSlice, nanoid } from "@reduxjs/toolkit";

const initialColumns = [
  { key: "name", label: "Name", visible: true },
  { key: "email", label: "Email", visible: true },
  { key: "age", label: "Age", visible: true },
  { key: "role", label: "Role", visible: true },
];

const sampleRows = [
  { id: "1", name: "Alice", email: "alice@example.com", age: 28, role: "Designer" },
  { id: "2", name: "Bob", email: "bob@example.com", age: 34, role: "Engineer" },
  { id: "3", name: "Charlie", email: "charlie@example.com", age: 25, role: "Manager" },
];

const tableSlice = createSlice({
  name: "table",
  initialState: {
    rows: sampleRows,
    columns: initialColumns,
  },
  reducers: {
    addRow: (state, action) => {
      state.rows.unshift({ id: nanoid(), ...action.payload });
    },
    addColumn: (state, action) => {
      // action.payload: { label, key? }
      const label = action.payload.label || "New Field";
      let key = action.payload.key || label.toLowerCase().replace(/\s+/g, "_");
      // ensure unique key
      let suffix = 1;
      const existingKeys = new Set(state.columns.map((c) => c.key));
      while (existingKeys.has(key)) {
        key = `${key}_${suffix++}`;
      }
      state.columns.push({ key, label, visible: true });
    },
    deleteRow: (state, action) => {
      state.rows = state.rows.filter((r) => r.id !== action.payload);
    },
    updateRow: (state, action) => {
      const { id, data } = action.payload;
      const index = state.rows.findIndex((r) => r.id === id);
      if (index !== -1) state.rows[index] = { ...state.rows[index], ...data };
    },
    toggleColumn: (state, action) => {
      const col = state.columns.find((c) => c.key === action.payload);
      if (col) col.visible = !col.visible;
    },
    setRows: (state, action) => {
      state.rows = action.payload;
    },
  },
});

export const { addRow, addColumn, deleteRow, updateRow, toggleColumn, setRows } = tableSlice.actions;
export default tableSlice.reducer;
