export function formatProcessingTime(now: Date): string {
  const target = new Date(now);
  target.setUTCHours(11, 0, 0, 0);
  if (now.getTime() > target.getTime()) {
    target.setUTCDate(target.getUTCDate() + 1);
  }

  const totalMinutes = Math.floor((target.getTime() - now.getTime()) / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const parts: string[] = [];

  if (hours > 0) {
    parts.push(hours === 1 ? "1 hour" : `${hours} hours`);
  }
  if (minutes > 0 || hours === 0) {
    parts.push(minutes === 1 ? "1 minute" : `${minutes} minutes`);
  }

  return parts.join(" ");
}
