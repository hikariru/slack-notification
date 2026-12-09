import type { WeatherJobConfig } from "../lib/config";
import { getPressureIcon } from "./PressureIconFormatter";
import { getWeatherIcon } from "./WeatherIconFormatter";
import { weatherRetriever } from "./WeatherRetriever";

export const weatherMessageFormatter = {
  async prepareWeatherNotification(config: Pick<WeatherJobConfig, "placeName" | "apiEndpoint">) {
    const forecast = await weatherRetriever.getForecast(config.apiEndpoint);
    if (!forecast.length) return null;

    const lines = forecast.map(({ nextDay, hour, temp, weather, delta }) => {
      const temperature = temp === null ? "気温不明" : `${temp}°C`;
      const pressureIcon = delta === null ? "" : `　${getPressureIcon(delta)}`;
      return `${nextDay ? "翌" : ""}${hour}時　${getWeatherIcon(weather)} ${temperature}${pressureIcon}`;
    });
    const header = `:round_pushpin: ${config.placeName}　${forecast[0].forecastDate}の予報`;
    return { message: [header, ...lines, "出典: <https://open-meteo.com/|Open-Meteo>"].join("\n") };
  },
};
