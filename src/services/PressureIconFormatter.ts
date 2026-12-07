export function getPressureIcon(delta: number): string {
  if (delta <= -4) return ":bomb:";
  if (delta <= -2) return ":warning:";
  if (delta <= -1) return ":arrow_heading_down:";
  if (delta >= 2) return ":arrow_heading_up:";
  return ":ok:";
}
