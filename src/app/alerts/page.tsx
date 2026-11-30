"use client";

import * as React from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  FormControlLabel,
  InputAdornment,
  Paper,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import {
  RATE_ALERT_CURRENCIES,
  rateAlertsApi,
  type RateAlertCurrency,
  type RateAlertSettings,
} from "@/api/rate-alerts";
import { AppHeader, BORDER, WARM_BG } from "@/components/AppHeader";
import { extractErrorMessage } from "@/lib/api-error";

type Draft = {
  email: string;
  alerts: Record<RateAlertCurrency, { enabled: boolean; margin: string }>;
};

function toDraft(settings: RateAlertSettings): Draft {
  const alerts = {} as Draft["alerts"];
  for (const currency of RATE_ALERT_CURRENCIES) {
    const found = settings.alerts.find((a) => a.currency === currency);
    alerts[currency] = {
      enabled: found?.enabled ?? false,
      margin: found?.margin != null ? String(found.margin) : "",
    };
  }
  return { email: settings.email ?? "", alerts };
}

function RateAlertsContent() {
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [draft, setDraft] = React.useState<Draft | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [saveError, setSaveError] = React.useState<string | null>(null);
  const [saved, setSaved] = React.useState(false);

  React.useEffect(() => {
    rateAlertsApi
      .getMine()
      .then((settings) => setDraft(toDraft(settings)))
      .catch((err) =>
        setLoadError(extractErrorMessage(err, "Failed to load rate alerts")),
      )
      .finally(() => setLoading(false));
  }, []);

  const change = (update: (current: Draft) => Draft) => {
    setDraft((current) => (current ? update(current) : current));
    setSaved(false);
    setSaveError(null);
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft) return;

    setSaving(true);
    setSaveError(null);
    setSaved(false);

    try {
      const updated = await rateAlertsApi.updateMine({
        email: draft.email.trim() || null,
        alerts: RATE_ALERT_CURRENCIES.map((currency) => {
          const { enabled, margin } = draft.alerts[currency];
          const text = margin.trim();
          return {
            currency,
            enabled,
            margin: text === "" ? null : Number(text),
          };
        }),
      });
      setDraft(toDraft(updated));
      setSaved(true);
    } catch (err) {
      setSaveError(extractErrorMessage(err, "Failed to save rate alerts"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: WARM_BG, pb: { xs: 10, sm: 0 } }}>
      <AppHeader />
      <Box p={{ xs: 2, sm: 3 }}>
        <Typography variant="h4" fontWeight={700} mb={2}>
          Rate alerts
        </Typography>

        <Paper
          component="form"
          onSubmit={handleSave}
          elevation={1}
          sx={{
            borderRadius: 2,
            border: `1px solid ${BORDER}`,
            bgcolor: "#fff",
            p: { xs: 2, sm: 3 },
            maxWidth: 520,
          }}
        >
          <Typography variant="body2" color="text.secondary" mb={3}>
            Get an email when a sell rate moves by at least your margin, up or
            down. After each email, the new rate becomes the starting point for
            the next one.
          </Typography>

          {loading && (
            <Box textAlign="center" py={2}>
              <CircularProgress size={24} />
            </Box>
          )}
          {loadError && <Alert severity="error">{loadError}</Alert>}

          {draft && (
            <Box display="flex" flexDirection="column" gap={3}>
              {saved && (
                <Alert severity="success" onClose={() => setSaved(false)}>
                  Rate alerts saved.
                </Alert>
              )}
              {saveError && <Alert severity="error">{saveError}</Alert>}

              <TextField
                label="Send alerts to"
                type="email"
                size="small"
                fullWidth
                value={draft.email}
                onChange={(event) =>
                  change((d) => ({ ...d, email: event.target.value }))
                }
                helperText="Separate from your login email. Clearing it turns all alerts off."
              />

              {RATE_ALERT_CURRENCIES.map((currency) => {
                const alert = draft.alerts[currency];
                return (
                  <Box
                    key={currency}
                    sx={{
                      border: `1px solid ${BORDER}`,
                      borderRadius: 2,
                      p: 2,
                    }}
                  >
                    <FormControlLabel
                      control={
                        <Switch
                          checked={alert.enabled}
                          onChange={(event) =>
                            change((d) => ({
                              ...d,
                              alerts: {
                                ...d.alerts,
                                [currency]: {
                                  ...alert,
                                  enabled: event.target.checked,
                                },
                              },
                            }))
                          }
                        />
                      }
                      label={
                        <Typography fontWeight={600}>
                          {currency} sell rate
                        </Typography>
                      }
                    />
                    <TextField
                      label="Margin"
                      size="small"
                      fullWidth
                      value={alert.margin}
                      onChange={(event) =>
                        change((d) => ({
                          ...d,
                          alerts: {
                            ...d.alerts,
                            [currency]: {
                              ...alert,
                              margin: event.target.value,
                            },
                          },
                        }))
                      }
                      slotProps={{
                        htmlInput: { inputMode: "decimal" },
                        input: {
                          endAdornment: (
                            <InputAdornment position="end">lek</InputAdornment>
                          ),
                        },
                      }}
                      helperText="For example 0.2: 81.60 to 81.40 or 81.80 sends an email."
                      sx={{ mt: 1.5 }}
                    />
                  </Box>
                );
              })}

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
                  {saving ? "Saving..." : "Save"}
                </Button>
              </Box>
            </Box>
          )}
        </Paper>
      </Box>
    </Box>
  );
}

export default function RateAlertsPage() {
  return <RateAlertsContent />;
}
