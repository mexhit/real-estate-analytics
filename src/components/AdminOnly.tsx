"use client";

import * as React from "react";
import { Box, Typography } from "@mui/material";
import { isAdmin } from "@/api/client";
import { AppHeader, WARM_BG } from "@/components/AppHeader";

/** Renders its children for Admins only; everyone else sees a plain notice. */
export function AdminOnly({ children }: { children: React.ReactNode }) {
  if (isAdmin()) {
    return children;
  }

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: WARM_BG }}>
      <AppHeader />
      <Box p={{ xs: 2, sm: 3 }}>
        <Typography variant="h5" fontWeight={700} mb={1}>
          Admins only
        </Typography>
        <Typography color="text.secondary">
          You do not have access to this page.
        </Typography>
      </Box>
    </Box>
  );
}
