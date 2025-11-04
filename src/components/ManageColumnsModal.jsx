import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { toggleColumn, addColumn } from "../redux/tableSlice";
import {
  Box,
  FormGroup,
  FormControlLabel,
  Checkbox,
  Paper,
  TextField,
  Button,
} from "@mui/material";

export default function ManageColumnsModal() {
  const dispatch = useDispatch();
  const columns = useSelector((s) => s.table.columns);
  const [newLabel, setNewLabel] = useState("");

  const handleAdd = () => {
    const label = newLabel.trim();
    if (!label) return;
    dispatch(addColumn({ label }));
    setNewLabel("");
  };

  return (
    <Paper sx={{ p: 2, mb: 2 }}>
      <Box sx={{ display: "flex", gap: 2, alignItems: "center", mb: 1 }}>
        <TextField
          size="small"
          label="Add field"
          placeholder="Department"
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value)}
        />
        <Button variant="outlined" onClick={handleAdd}>
          Add
        </Button>
      </Box>

      <Box>
        <FormGroup row>
          {columns.map((col) => (
            <FormControlLabel
              key={col.key}
              control={
                <Checkbox
                  checked={!!col.visible}
                  onChange={() => dispatch(toggleColumn(col.key))}
                />
              }
              label={col.label}
            />
          ))}
        </FormGroup>
      </Box>
    </Paper>
  );
}
