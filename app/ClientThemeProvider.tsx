"use client";
import { ThemeProvider, CssBaseline } from "@mui/material";
import theme from "./theme";
import React from "react";

export default function ClientThemeProvider({ children }: React.PropsWithChildren<{}>) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
} 