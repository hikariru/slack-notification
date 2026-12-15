export interface Env {
  SLACK_BOT_TOKEN?: string;
  SLACK_SIGNING_SECRET?: string;
  NATURE_REMO_TOKEN?: string;
  GENERAL_CHANNEL_ID?: string;
  WEATHER_CHANNEL_ID?: string;
  FORECAST_LATITUDE?: string;
  FORECAST_LONGITUDE?: string;
  FORECAST_PLACE_NAME?: string;
  TIMEZONE?: string;
}

const requireString = (env: Env, key: keyof Env): string => {
  const value = env[key];
  if (!value) {
    throw new Error(`${key} is required`);
  }
  return value;
};

export interface RemoJobConfig {
  apiEndpoint: string;
  token: string;
  timezone: string;
  slackBotToken: string;
  slackChannelId: string;
  temperatureThreshold: { max: number; min: number };
  humidityThreshold: { max: number; min: number };
}

export const getRemoJobConfig = (env: Env): RemoJobConfig => ({
  apiEndpoint: "https://api.nature.global/1/devices",
  token: requireString(env, "NATURE_REMO_TOKEN"),
  timezone: env.TIMEZONE || "Asia/Tokyo",
  slackBotToken: requireString(env, "SLACK_BOT_TOKEN"),
  slackChannelId: requireString(env, "WEATHER_CHANNEL_ID"),
  temperatureThreshold: { max: 28, min: 17 },
  humidityThreshold: { max: 70, min: 40 },
});

export interface WeatherJobConfig {
  apiEndpoint: string;
  placeName: string;
  slackBotToken: string;
  slackChannelId: string;
}

export const getForecastNotificationConfig = (env: Env) => {
  const slackChannelId = env.WEATHER_CHANNEL_ID || env.GENERAL_CHANNEL_ID;
  if (!slackChannelId) {
    throw new Error("WEATHER_CHANNEL_ID or GENERAL_CHANNEL_ID is required");
  }

  return {
    latitude: env.FORECAST_LATITUDE || "35.69",
    longitude: env.FORECAST_LONGITUDE || "139.75",
    timezone: env.TIMEZONE || "Asia/Tokyo",
    placeName: env.FORECAST_PLACE_NAME || "東京",
    slackBotToken: requireString(env, "SLACK_BOT_TOKEN"),
    slackChannelId,
  };
};

export const getWeatherJobConfig = (env: Env): WeatherJobConfig => {
  const config = getForecastNotificationConfig(env);
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.search = new URLSearchParams({
    latitude: config.latitude,
    longitude: config.longitude,
    timezone: config.timezone,
    forecast_days: "2",
    hourly: "temperature_2m,weather_code,pressure_msl",
  }).toString();
  return {
    apiEndpoint: url.toString(),
    placeName: config.placeName,
    slackBotToken: config.slackBotToken,
    slackChannelId: config.slackChannelId,
  };
};
