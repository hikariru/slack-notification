import { httpClient } from "../lib/httpClient";

interface HourlyForecast {
  time: string[];
  temperature_2m: (number | null)[];
  weather_code: (number | null)[];
  pressure_msl: (number | null)[];
}

export const weatherRetriever = {
  async getForecast(apiEndpoint: string) {
    const { hourly } = await httpClient.get<{ hourly: HourlyForecast }>(apiEndpoint);
    const forecastDate = hourly.time[0]?.split("T")[0];
    const pressures = new Map(hourly.time.map((time, i) => [time, hourly.pressure_msl[i]]));
    return hourly.time.flatMap((time, i) => {
      const [date, clock] = time.split("T");
      const hour = Number(clock?.slice(0, 2));
      const nextDay = date !== forecastDate;
      if (hour % 3 !== 0 || (nextDay ? hour > 3 : hour < 6)) return [];
      const pressure = hourly.pressure_msl[i] ?? null;
      const previousDate = hour === 0 ? forecastDate : date;
      const previousHour = (hour + 21) % 24;
      const previous =
        pressures.get(`${previousDate}T${String(previousHour).padStart(2, "0")}:00`) ?? null;
      const temp = hourly.temperature_2m[i] ?? null;
      const weather = hourly.weather_code[i] ?? null;
      if (pressure === null && temp === null && weather === null) return [];
      const delta =
        pressure !== null && previous !== null ? Number((pressure - previous).toFixed(1)) : null;
      return [{ forecastDate, nextDay, hour, temp, weather, delta }];
    });
  },
};
