/**
 * Federated Batch Registry
 * Maps USN prefixes (e.g. "1RM25", "1RM26") to their own isolated Render backend + Supabase DB.
 * Each batch maintains completely separate students, leaderboards, admins, faculty, and academia data.
 */

export type BatchRole = "seniors" | "juniors";

export interface BatchConfig {
  /** 5-character USN prefix, e.g. "1RM25" or "1RM26" */
  prefix: string;
  /** College code prefix, e.g. "1RM" */
  collegeCode: string;
  /** Admission year code, e.g. "25" or "26" */
  yearCode: string;
  collegeName: string;
  label: string;
  shortLabel: string;
  role: BatchRole;
  description: string;
  /** Isolated backend API base URL for this batch */
  apiUrl: string;
  /** Whether to highlight the Juniors-only Academia hub */
  juniorsAcademia: boolean;
}

const STORAGE_KEY = "vtu_active_batch_prefix";
export const BATCH_CHANGED_EVENT = "vtu:batch-changed";

function resolveLocalFallback(): string {
  if (typeof window !== "undefined") {
    const host = window.location.hostname || "localhost";
    return `http://${host}:8000`;
  }
  return "http://localhost:8000";
}

function getDefault1RM25Url(): string {
  return (
    process.env.NEXT_PUBLIC_API_URL_1RM25 ||
    process.env.NEXT_PUBLIC_API_URL ||
    resolveLocalFallback()
  );
}

function getDefault1RM26Url(): string {
  return (
    process.env.NEXT_PUBLIC_API_URL_1RM26 ||
    process.env.NEXT_PUBLIC_API_URL ||
    resolveLocalFallback()
  );
}

/**
 * Master Federated Registry.
 * Add more college/batch entries here (each pointing to its own Render backend).
 */
export function getBatchRegistry(): BatchConfig[] {
  return [
    {
      prefix: "1RM25",
      collegeCode: "1RM",
      yearCode: "25",
      collegeName: "RNS / 1RM Campus",
      label: "2025 Batch (Seniors)",
      shortLabel: "Seniors '25",
      role: "seniors",
      description:
        "Senior branch-wise leaderboard, USN rank lookup, peer comparison, and semester analytics.",
      apiUrl: getDefault1RM25Url(),
      juniorsAcademia: false,
    },
    {
      prefix: "1RM26",
      collegeCode: "1RM",
      yearCode: "26",
      collegeName: "RNS / 1RM Campus",
      label: "2026 Batch (Juniors)",
      shortLabel: "Juniors '26",
      role: "juniors",
      description:
        "Juniors leaderboard + Juniors-only Academia hub with 1st-year study materials & VTU circulars.",
      apiUrl: getDefault1RM26Url(),
      juniorsAcademia: true,
    },
  ];
}

/**
 * Matches a partial or full USN input (e.g. "1RM", "1RM25", "1RM26CS001") against the registry.
 */
export function matchBatchesByInput(input: string): BatchConfig[] {
  const clean = input.trim().toUpperCase().replace(/\s+/g, "");
  const registry = getBatchRegistry();
  if (!clean) return registry;

  // Exact prefix match from a full or 5+ char USN (e.g. 1RM25CD052 -> 1RM25)
  if (clean.length >= 5) {
    const prefix5 = clean.slice(0, 5);
    const exact = registry.filter((b) => b.prefix === prefix5);
    if (exact.length > 0) return exact;
  }

  return registry.filter(
    (b) =>
      b.prefix.startsWith(clean) ||
      clean.startsWith(b.prefix) ||
      b.yearCode === clean ||
      b.collegeName.toUpperCase().includes(clean)
  );
}

export function getBatchByPrefix(prefix: string | null | undefined): BatchConfig | null {
  if (!prefix) return null;
  const clean = prefix.trim().toUpperCase().slice(0, 5);
  return getBatchRegistry().find((b) => b.prefix === clean) || null;
}

export function getActiveBatchPrefix(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const urlBatch = params.get("batch");
    if (urlBatch) {
      const matched = getBatchByPrefix(urlBatch);
      if (matched) {
        localStorage.setItem(STORAGE_KEY, matched.prefix);
        return matched.prefix;
      }
    }
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && getBatchByPrefix(stored)) {
      return stored;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export function getActiveBatchConfig(): BatchConfig | null {
  const prefix = getActiveBatchPrefix();
  return prefix ? getBatchByPrefix(prefix) : null;
}

export function setActiveBatchPrefix(prefix: string): BatchConfig | null {
  const matched = getBatchByPrefix(prefix);
  if (!matched) return null;
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEY, matched.prefix);
      window.dispatchEvent(new CustomEvent(BATCH_CHANGED_EVENT, { detail: matched }));
    } catch {
      // ignore
    }
  }
  return matched;
}
