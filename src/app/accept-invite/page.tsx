"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Alert,
  Box,
  Button,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { authApi } from "@/api/auth";
import { extractErrorMessage } from "@/lib/api-error";

const MIN_PASSWORD_LENGTH = 8;

export default function AcceptInvitePage() {
  const router = useRouter();
  const [token, setToken] = React.useState<string | null | undefined>(
    undefined,
  );
  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [done, setDone] = React.useState(false);

  // Read the query on the client so the page stays statically renderable.
  React.useEffect(() => {
    setToken(new URLSearchParams(window.location.search).get("token"));
  }, []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      await authApi.acceptInvite({ token: token as string, password });
      setDone(true);
      setTimeout(() => router.replace("/login"), 2000);
    } catch (err) {
      setError(
        extractErrorMessage(
          err,
          "This invitation link is invalid or has expired.",
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      minHeight="100vh"
      display="flex"
      alignItems="center"
      justifyContent="center"
      sx={{ backgroundColor: "#f4f6f8", px: 2 }}
    >
      <Paper
        elevation={1}
        sx={{
          width: "100%",
          maxWidth: 420,
          p: { xs: 3, sm: 4 },
          borderRadius: 2,
          border: "1px solid",
          borderColor: "divider",
        }}
      >
        <Stack component="form" spacing={2.5} onSubmit={handleSubmit}>
          <Box>
            <Typography variant="h4" fontWeight={700}>
              Set your password
            </Typography>
            <Typography color="text.secondary" mt={0.75}>
              Choose a password to finish setting up your account.
            </Typography>
          </Box>

          {token === null && (
            <Alert severity="error">
              This invitation link is invalid: it has no token. Ask an Admin to
              resend your invitation.
            </Alert>
          )}
          {error && <Alert severity="error">{error}</Alert>}
          {done && (
            <Alert severity="success">
              Password set. Taking you to sign in...
            </Alert>
          )}

          {!done && (
            <>
              <TextField
                label="Password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                fullWidth
                autoComplete="new-password"
                autoFocus
                helperText={`At least ${MIN_PASSWORD_LENGTH} characters`}
              />
              <TextField
                label="Confirm password"
                type="password"
                value={confirm}
                onChange={(event) => setConfirm(event.target.value)}
                required
                fullWidth
                autoComplete="new-password"
              />
              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={loading || !token}
                sx={{ textTransform: "none", borderRadius: 2 }}
              >
                {loading ? "Saving..." : "Set password"}
              </Button>
            </>
          )}

          <Typography variant="body2" textAlign="center">
            <Link href="/login">Go to sign in</Link>
          </Typography>
        </Stack>
      </Paper>
    </Box>
  );
}
