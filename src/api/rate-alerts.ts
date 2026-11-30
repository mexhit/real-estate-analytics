import { apiClient } from "@/api/client";

export const RATE_ALERT_CURRENCIES = ["EUR", "USD"] as const;

export type RateAlertCurrency = (typeof RATE_ALERT_CURRENCIES)[number];

export interface RateAlertSetting {
  currency: RateAlertCurrency;
  enabled: boolean;
  margin: number | null;
}

export interface RateAlertSettings {
  /** The Alert Address; null until the User sets it. */
  email: string | null;
  alerts: RateAlertSetting[];
}

export interface RateAlertSettingsInput {
  email: string | null;
  alerts: RateAlertSetting[];
}

class RateAlertsApi {
  getMine(): Promise<RateAlertSettings> {
    return apiClient
      .get("/rate-alerts/me")
      .then((response: { data: RateAlertSettings }) => response.data);
  }

  updateMine(input: RateAlertSettingsInput): Promise<RateAlertSettings> {
    return apiClient
      .put("/rate-alerts/me", input)
      .then((response: { data: RateAlertSettings }) => response.data);
  }
}

export const rateAlertsApi = new RateAlertsApi();
