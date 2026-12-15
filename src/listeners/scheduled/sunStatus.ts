import { DateTime } from "luxon";
import { SlackAPIClient } from "slack-web-api-client";
import { getTimes } from "suncalc";
import { type Env, getForecastNotificationConfig } from "../../lib/config";
import logger from "../../lib/logger";

export default async function sunStatusJob(env: Env, scheduledTime: number): Promise<void> {
  const config = getForecastNotificationConfig(env);
  const times = getTimes(
    new Date(scheduledTime),
    Number(config.latitude),
    Number(config.longitude)
  );
  for (const event of ["sunrise", "sunset"] as const) {
    const time = times[event];
    if (!time || Math.round(time.getTime() / 60000) !== Math.floor(scheduledTime / 60000)) continue;

    const clock = DateTime.fromMillis(scheduledTime, { zone: config.timezone }).toFormat("HH:mm");
    const label = event === "sunrise" ? "🌅 日の出" : "🌇 日没";
    try {
      const client = new SlackAPIClient(config.slackBotToken);
      const result = await client.chat.postMessage({
        channel: config.slackChannelId,
        text: `${label}です（${clock}）`,
      });
      if (!result.ok) logger.error("Slack API error:", result.error);
    } catch (error) {
      logger.error(`Failed to send ${event} notification:`, error);
    }
  }
}
