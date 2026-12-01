export function bytes(value: number | string | null | undefined) {
  if (value == null) return '—';
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) return '—';
  if (number === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const index = Math.min(
    Math.floor(Math.log(number) / Math.log(1024)),
    units.length - 1,
  );
  return `${(number / 1024 ** index).toLocaleString(undefined, { maximumFractionDigits: index > 0 ? 1 : 0 })} ${units[index]}`;
}
export function date(value: string | null) {
  return value
    ? new Date(value).toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Not scanned yet';
}
export function isRunning(status: string) {
  return status === 'pending' || status === 'active';
}

// Stable sample dates prevent timezone/locale hydration differences on the public demo.
export function dateOnly(value: string | null) {
  return value
    ? new Date(value).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'UTC',
      })
    : 'Not scanned yet';
}
