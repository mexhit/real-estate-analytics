import { isAxiosError } from "axios";

/** The backend's message (a string or a list of validation messages), else a fallback. */
export function extractErrorMessage(err: unknown, fallback: string): string {
  if (isAxiosError(err)) {
    const message = err.response?.data?.message;
    if (Array.isArray(message)) return message.join(", ");
    return message ?? err.message ?? fallback;
  }

  return err instanceof Error ? err.message : fallback;
}
