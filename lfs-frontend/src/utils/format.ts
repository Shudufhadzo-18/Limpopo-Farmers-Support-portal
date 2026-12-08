export function humanize(value: string): string {
  return value.replace(/([a-z])([A-Z])/g, "$1 $2");
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
  }).format(amount);
}


function parseApiDate(iso: string): Date {
  const hasZone = /(Z|[+-]\d{2}:\d{2})$/.test(iso);
  return new Date(hasZone ? iso : `${iso}Z`);
}

export function formatDate(iso: string): string {
  return parseApiDate(iso).toLocaleDateString("en-ZA", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(iso: string): string {
  return parseApiDate(iso).toLocaleString("en-ZA", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}


export function daysSince(iso: string): number {
  const ms = Date.now() - parseApiDate(iso).getTime();
  return Math.max(0, Math.floor(ms / 86_400_000));
}

export function formatDays(days: number): string {
  if (days === 0) return "today";
  return days === 1 ? "1 day ago" : `${days} days ago`;
}
export function todayIso(): string {
  return new Date().toLocaleDateString("en-CA");
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}