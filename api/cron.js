name: 🤖 Subtitle Bot Cron

# ─────────────────────────────────────────────────────────────
# Vercel Hobby plan only allows 1 cron/day.
# This GitHub Actions workflow calls /api/cron every 5 minutes
# for free, bypassing that limit entirely.
#
# Required GitHub Secrets (repo Settings → Secrets → Actions):
#   VERCEL_APP_URL  →  https://your-app.vercel.app
#   CRON_SECRET     →  same value as your Vercel env var
# ─────────────────────────────────────────────────────────────

on:
  schedule:
    - cron: '*/5 * * * *'   # every 5 minutes
  workflow_dispatch:         # allow manual trigger from GitHub UI

jobs:
  trigger:
    name: Trigger Bot
    runs-on: ubuntu-latest
    timeout-minutes: 5

    steps:
      - name: 🚀 Call /api/cron
        run: |
          HTTP_STATUS=$(curl --silent --output /tmp/response.txt \
            --write-out "%{http_code}" \
            --max-time 55 \
            -X GET "${{ secrets.VERCEL_APP_URL }}/api/cron" \
            -H "Authorization: Bearer ${{ secrets.CRON_SECRET }}")

          echo "HTTP Status: $HTTP_STATUS"
          echo "Response:"
          cat /tmp/response.txt

          if [ "$HTTP_STATUS" -ne 200 ]; then
            echo "❌ Bot returned non-200 status: $HTTP_STATUS"
            exit 1
          fi

          echo "✅ Bot run complete"
