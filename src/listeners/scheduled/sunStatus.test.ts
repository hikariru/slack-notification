import { describe, expect, it, vi } from "vitest";
import sunStatusJob from "./sunStatus";

const postMessage = vi.fn().mockResolvedValue({ ok: true });
vi.mock("slack-web-api-client", () => ({
  SlackAPIClient: vi.fn().mockImplementation(function SlackAPIClient() {
    return { chat: { postMessage } };
  }),
}));

const env = {
  SLACK_BOT_TOKEN: "test",
  WEATHER_CHANNEL_ID: "C_WEATHER",
  GENERAL_CHANNEL_ID: "C_GENERAL",
  FORECAST_PLACE_NAME: "宇都宮市",
  FORECAST_LATITUDE: "36.5551",
  FORECAST_LONGITUDE: "139.8828",
  TIMEZONE: "Asia/Tokyo",
};

describe("sunStatusJob", () => {
  it.each([
    ["2026-06-21", "04:22", "19:02"],
    ["2026-12-21", "06:48", "16:28"],
  ])("posts only at local sunrise and sunset on %s", async (day, morning, evening) => {
    postMessage.mockClear();
    const start = Date.parse(day + "T00:00:00+09:00");
    for (let minute = 0; minute < 1440; minute++) {
      const time = start + minute * 60000;
      const count = postMessage.mock.calls.length;
      await sunStatusJob(env, time);
      if (postMessage.mock.calls.length > count) {
        const clock = new Date(time + 9 * 3600000).toISOString().slice(11, 16);
        expect(clock).toBe(count === 0 ? morning : evening);
        const event = count === 0 ? "🌅 日の出" : "🌇 日没";
        expect(postMessage).toHaveBeenLastCalledWith({
          channel: "C_WEATHER",
          text: `${event}です（${clock}）`,
        });
      }
    }
    expect(postMessage).toHaveBeenCalledTimes(2);
  });
});
