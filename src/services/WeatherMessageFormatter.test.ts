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
