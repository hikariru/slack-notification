export function getWeatherIcon(code: number | null): string {
  if (code === 0 || code === 1) return ":sunny:";
  if (code === 2) return ":partly_sunny:";
  if (code === 3) return ":cloud:";
  if (code === 45 || code === 48) return ":fog:";
  if ([71, 73, 75, 77, 85, 86].includes(code ?? -1)) return ":snowflake:";
  if ([95, 96, 99].includes(code ?? -1)) return ":zap:";
  if (code !== null && code >= 51 && code <= 82) return ":umbrella:";
  return "天気不明";
}
