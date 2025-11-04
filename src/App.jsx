import React from "react";
import DataTable from "./components/DataTable";
import ImportExport from "./components/ImportExport";
import { Container, Typography } from "@mui/material";

function App() {
  return (
    <Container>
      <Typography variant="h4" align="center" sx={{ mt: 3 }}>
        Dynamic Data Table Manager
      </Typography>
      <ImportExport />
      <DataTable />
    </Container>
  );
}

export default App;
