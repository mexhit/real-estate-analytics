"use client";

import * as React from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { usersApi, type Role, type User } from "@/api/users";
import { AdminOnly } from "@/components/AdminOnly";
import { AppHeader, WARM_BG } from "@/components/AppHeader";
import { extractErrorMessage } from "@/lib/api-error";

const ROLES: Role[] = ["user", "admin"];

function formatDate(value: string | null) {
  return value ? new Date(value).toLocaleString() : "";
}

function InviteForm({
  onInvited,
}: {
  onInvited: (message: { severity: "success" | "warning"; text: string }) => void;
}) {
  const [email, setEmail] = React.useState("");
  const [firstName, setFirstName] = React.useState("");
  const [lastName, setLastName] = React.useState("");
  const [role, setRole] = React.useState<Role>("user");
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const { user, invitationSent } = await usersApi.invite({
        email,
        firstName,
        lastName,
        role,
      });
      setEmail("");
      setFirstName("");
      setLastName("");
      setRole("user");
      onInvited(
        invitationSent
          ? { severity: "success", text: `Invitation sent to ${user.email}.` }
          : {
              severity: "warning",
              text: `The invitation for ${user.email} was created but the email could not be sent. Use Resend to try again.`,
            },
      );
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to send invitation"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Paper
      elevation={1}
      sx={{
        borderRadius: 2,
        border: "1px solid",
        borderColor: "divider",
        p: { xs: 2, sm: 3 },
        mb: 3,
      }}
    >
      <Typography variant="h6" fontWeight={600} mb={2}>
        Invite a user
      </Typography>
      <Stack component="form" spacing={2} onSubmit={handleSubmit}>
        {error && <Alert severity="error">{error}</Alert>}
        <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
          <TextField
            label="Email"
            type="email"
            size="small"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            fullWidth
          />
          <TextField
            label="First name"
            size="small"
            value={firstName}
            onChange={(event) => setFirstName(event.target.value)}
            required
            fullWidth
          />
          <TextField
            label="Last name"
            size="small"
            value={lastName}
            onChange={(event) => setLastName(event.target.value)}
            required
            fullWidth
          />
          <TextField
            label="Role"
            select
            size="small"
            value={role}
            onChange={(event) => setRole(event.target.value as Role)}
            sx={{ minWidth: 120 }}
          >
            {ROLES.map((r) => (
              <MenuItem key={r} value={r}>
                {r}
              </MenuItem>
            ))}
          </TextField>
        </Stack>
        <Box>
          <Button
            type="submit"
            variant="contained"
            disabled={saving}
            sx={{
              textTransform: "none",
              minHeight: { xs: 44, sm: 0 },
              width: { xs: "100%", sm: "auto" },
            }}
          >
            {saving ? "Sending..." : "Send invitation"}
          </Button>
        </Box>
      </Stack>
    </Paper>
  );
}

function UsersContent() {
  const [users, setUsers] = React.useState<User[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [actionError, setActionError] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<{
    severity: "success" | "warning";
    text: string;
  } | null>(null);
  const [busyId, setBusyId] = React.useState<string | null>(null);

  const reload = React.useCallback(async () => {
    try {
      setUsers(await usersApi.list());
      setLoadError(null);
    } catch (err) {
      setLoadError(extractErrorMessage(err, "Failed to load users"));
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void reload();
  }, [reload]);

  const run = async (id: string, action: () => Promise<void>) => {
    setBusyId(id);
    setActionError(null);
    setNotice(null);
    try {
      await action();
      await reload();
    } catch (err) {
      setActionError(extractErrorMessage(err, "Action failed"));
    } finally {
      setBusyId(null);
    }
  };

  const resend = (user: User) =>
    run(user.id, async () => {
      const { invitationSent } = await usersApi.resendInvitation(user.id);
      setNotice(
        invitationSent
          ? { severity: "success", text: `Invitation resent to ${user.email}.` }
          : {
              severity: "warning",
              text: `The email to ${user.email} could not be sent. Try Resend again.`,
            },
      );
    });

  const revoke = (user: User) => {
    if (!window.confirm(`Revoke the invitation for ${user.email}?`)) return;
    return run(user.id, () => usersApi.revokeInvitation(user.id));
  };

  const changeRole = (user: User, role: Role) =>
    run(user.id, async () => {
      await usersApi.update(user.id, { role });
    });

  const setActive = (user: User, isActive: boolean) =>
    run(user.id, async () => {
      await usersApi.update(user.id, { isActive });
    });

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: WARM_BG }}>
      <AppHeader />
      <Box p={{ xs: 2, sm: 3 }} pb={{ xs: 10, sm: 3 }}>
        <Typography variant="h4" fontWeight={700} mb={2}>
          Users
        </Typography>

        <InviteForm
          onInvited={(message) => {
            setActionError(null);
            setNotice(message);
            void reload();
          }}
        />

        {notice && (
          <Alert
            severity={notice.severity}
            sx={{ mb: 2 }}
            onClose={() => setNotice(null)}
          >
            {notice.text}
          </Alert>
        )}
        {actionError && (
          <Alert
            severity="error"
            sx={{ mb: 2 }}
            onClose={() => setActionError(null)}
          >
            {actionError}
          </Alert>
        )}

        {loading ? (
          <Box textAlign="center" py={3}>
            <CircularProgress size={24} />
          </Box>
        ) : loadError ? (
          <Alert severity="error">{loadError}</Alert>
        ) : (
          <TableContainer
            component={Paper}
            elevation={1}
            sx={{ borderRadius: 2, border: "1px solid", borderColor: "divider" }}
          >
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Role</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Invite expires</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((user) => {
                  const busy = busyId === user.id;
                  return (
                    <TableRow key={user.id}>
                      <TableCell>
                        {user.firstName} {user.lastName}
                      </TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        {user.status === "active" ? (
                          <Select
                            size="small"
                            value={user.role}
                            disabled={busy}
                            onChange={(event) =>
                              void changeRole(user, event.target.value as Role)
                            }
                            inputProps={{ "aria-label": `Role of ${user.email}` }}
                          >
                            {ROLES.map((r) => (
                              <MenuItem key={r} value={r}>
                                {r}
                              </MenuItem>
                            ))}
                          </Select>
                        ) : (
                          user.role
                        )}
                      </TableCell>
                      <TableCell>{user.status}</TableCell>
                      <TableCell>
                        {user.status === "pending"
                          ? formatDate(user.inviteExpiresAt)
                          : ""}
                      </TableCell>
                      <TableCell align="right">
                        <Stack
                          direction="row"
                          spacing={1}
                          justifyContent="flex-end"
                        >
                          {user.status === "pending" && (
                            <>
                              <Button
                                size="small"
                                disabled={busy}
                                onClick={() => void resend(user)}
                                sx={{ textTransform: "none" }}
                              >
                                Resend
                              </Button>
                              <Button
                                size="small"
                                color="error"
                                disabled={busy}
                                onClick={() => void revoke(user)}
                                sx={{ textTransform: "none" }}
                              >
                                Revoke
                              </Button>
                            </>
                          )}
                          {user.status === "active" && (
                            <Button
                              size="small"
                              color="error"
                              disabled={busy}
                              onClick={() => void setActive(user, false)}
                              sx={{ textTransform: "none" }}
                            >
                              Deactivate
                            </Button>
                          )}
                          {user.status === "deactivated" && (
                            <Button
                              size="small"
                              disabled={busy}
                              onClick={() => void setActive(user, true)}
                              sx={{ textTransform: "none" }}
                            >
                              Reactivate
                            </Button>
                          )}
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Box>
    </Box>
  );
}

export default function UsersPage() {
  return (
    <AdminOnly>
      <UsersContent />
    </AdminOnly>
  );
}
