const parseLocalDate = (raw: string): Date | null => {
  const match = /^(\d{4})[/-](\d{2})[/-](\d{2})$/.exec(raw.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day, 0, 0, 0, 0);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
};

/**
 * Converts local YYYY/MM/DD (or YYYY-MM-DD) inputs from the phone into
 * half-open UTC ISO boundaries [createdFrom, createdBefore) for backend filtering.
 */
export const localDateRangeToUtc = (
  startDate?: string,
  endDate?: string
): { createdFrom?: string; createdBefore?: string } => {
  const rawStart = startDate?.trim() || "";
  const rawEnd = endDate?.trim() || "";

  let start = rawStart ? parseLocalDate(rawStart) : null;
  let end = rawEnd ? parseLocalDate(rawEnd) : null;

  if (rawStart && !start) {
    throw new Error("Invalid start date");
  }
  if (rawEnd && !end) {
    throw new Error("Invalid end date");
  }

  if (start && end && start > end) {
    [start, end] = [end, start];
  }

  const effectiveEnd = end ?? start;
  const createdBefore = effectiveEnd
    ? new Date(
        effectiveEnd.getFullYear(),
        effectiveEnd.getMonth(),
        effectiveEnd.getDate() + 1,
        0,
        0,
        0,
        0
      ).toISOString()
    : undefined;

  return {
    createdFrom: start ? start.toISOString() : undefined,
    createdBefore,
  };
};

/** Validates a YYYY/MM/DD (or YYYY-MM-DD) calendar date string. */
export const isValidSlashDate = (raw: string): boolean => parseLocalDate(raw) !== null;

/** Returns today's local date formatted as YYYY/MM/DD. */
export const todaySlashDate = (): string => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}/${m}/${day}`;
};

/** Auto-formats numeric input into YYYY/MM/DD as the user types on a number pad. */
export const formatDateInput = (raw: string): string => {
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 4) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 4)}/${digits.slice(4)}`;
  return `${digits.slice(0, 4)}/${digits.slice(4, 6)}/${digits.slice(6)}`;
};

/** Formats an ISO/SQLite UTC timestamp into the phone's local YYYY-MM-DD date. */
export const formatLocalDate = (value: string): string => {
  if (!value) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;

  const normalized =
    value.includes("T") || value.endsWith("Z")
      ? value
      : `${value.replace(" ", "T")}Z`;
  const date = new Date(normalized);

  if (Number.isNaN(date.getTime())) {
    return value.slice(0, 10);
  }

  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};
