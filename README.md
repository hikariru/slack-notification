# slack-notification

Cloudflare Workers上で動作する個人用Slack通知Bot。

## 機能

* `/ping` スラッシュコマンド
* `app_mention` イベントへの応答
* Cron Triggers経由で室温・湿度（Nature Remo）と天気予報（Open-Meteo）をSlackへ定期投稿

毎朝6時（日本時間）に、宇都宮市の当日6時から翌朝3時までの予報を3時間刻みで投稿する。気圧の変化は絵文字だけで表示する。海面更正気圧の3時間の低下幅が1、2、4 hPaに達したら順に ⤵️、⚠️、💣 を使い、2 hPa以上の上昇は ⤴️ とする。比較できない時刻は気圧アイコンを省く。地域の変更時は wrangler.jsonc の FORECAST_LATITUDE、FORECAST_LONGITUDE、FORECAST_PLACE_NAME をまとめて更新する。

日の出・日没には、天気予報と同じチャンネル（WEATHER_CHANNEL_ID、未設定なら GENERAL_CHANNEL_ID）に「🌅 日の出です（06:45）」「🌇 日没です（16:25）」のように個別に投稿する。毎分の Cron Trigger で予報地点の緯度・経度から SunCalc で時刻を計算し、最寄りの分に丸めて実行予定時刻と一致したときだけ投稿する。表示時刻は TIMEZONE に従う。

## 開発

```bash
bun install
cp .dev.vars.example .dev.vars  # 値を埋める
bun run dev                     # wrangler dev
```

## デプロイ

```bash
wrangler secret put SLACK_BOT_TOKEN
wrangler secret put SLACK_SIGNING_SECRET
wrangler secret put NATURE_REMO_TOKEN
wrangler secret put GENERAL_CHANNEL_ID
wrangler secret put WEATHER_CHANNEL_ID
bun run deploy
```
