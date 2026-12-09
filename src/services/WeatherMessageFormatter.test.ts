import { expect, it, vi } from "vitest";
import { getPressureIcon } from "./PressureIconFormatter";
import { httpClient } from "../lib/httpClient";
import { getWeatherJobConfig } from "../lib/config";
import { weatherMessageFormatter } from "./WeatherMessageFormatter";

it("shows pressure changes as icons and omits the icon when the comparison is missing", async () => {
  const mock = vi.spyOn(httpClient, "get").mockResolvedValue({
    hourly: {
      time: ["2026-12-07T03:00", "2026-12-07T06:00", "2026-12-07T09:00", "2026-12-07T15:00"],
      temperature_2m: [2, 0, 4, 8],
      weather_code: [0, 0, 3, 61],
      pressure_msl: [1012, 1010, 1011, 1009],
    },
  });
  try {
    const result = await weatherMessageFormatter.prepareWeatherNotification(
      getWeatherJobConfig({ SLACK_BOT_TOKEN: "test", WEATHER_CHANNEL_ID: "test" })
    );
    expect(result?.message.split("\n")).toEqual([
      ":round_pushpin: 東京　2026-12-07の予報",
      "6時　:sunny: 0°C　:warning:",
      "9時　:cloud: 4°C　:ok:",
      "15時　:umbrella: 8°C",
      "出典: <https://open-meteo.com/|Open-Meteo>",
    ]);
  } finally {
    mock.mockRestore();
  }
});

it.each([
  [-4, ":bomb:"],
  [-3.9, ":warning:"],
  [-2, ":warning:"],
  [-1.9, ":arrow_heading_down:"],
  [-1, ":arrow_heading_down:"],
  [-0.9, ":ok:"],
  [1.9, ":ok:"],
  [2, ":arrow_heading_up:"],
  [8, ":arrow_heading_up:"],
] as const)("classifies a three-hour change of %s hPa", (delta, label) => {
  expect(getPressureIcon(delta)).toBe(label);
});

it("includes midnight and 3 AM with pressure changes across the year boundary", async () => {
  const config = getWeatherJobConfig({ SLACK_BOT_TOKEN: "test", WEATHER_CHANNEL_ID: "test" });
  const mock = vi.spyOn(httpClient, "get").mockResolvedValue({
    hourly: {
      time: ["2026-12-31T21:00", "2027-01-01T00:00", "2027-01-01T03:00", "2027-01-01T06:00"],
      temperature_2m: [3, 2, 1, 0],
      weather_code: [0, 0, 0, 0],
      pressure_msl: [1010, 1006, 1008, 1009],
    },
  });
  try {
    const result = await weatherMessageFormatter.prepareWeatherNotification(config);
    expect(result?.message.split("\n")).toEqual([
      ":round_pushpin: 東京　2026-12-31の予報",
      "21時　:sunny: 3°C",
      "翌0時　:sunny: 2°C　:bomb:",
      "翌3時　:sunny: 1°C　:arrow_heading_up:",
      "出典: <https://open-meteo.com/|Open-Meteo>",
    ]);
    expect(new URL(config.apiEndpoint).searchParams.get("forecast_days")).toBe("2");
  } finally {
    mock.mockRestore();
  }
});
