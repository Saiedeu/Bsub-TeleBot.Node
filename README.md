# 🤖 SubSource বাংলা সাবটাইটেল Bot — Vercel Edition

নতুন বাংলা সাবটাইটেল আপলোড হলে স্বয়ংক্রিয়ভাবে Telegram চ্যানেল/গ্রুপে পোস্ট হবে।  
**সম্পূর্ণ বিনামূল্যে** — Vercel + Vercel KV দিয়ে হোস্ট করুন, কোনো সার্ভার লাগবে না!

---

## 📁 প্রজেক্ট স্ট্রাকচার

```
subtitle-bot-vercel/
├── api/
│   ├── cron.js       ← প্রতি ৫ মিনিটে auto-trigger (Vercel Cron)
│   ├── status.js     ← Health check page
│   ├── trigger.js    ← ম্যানুয়াল trigger (POST)
│   └── reset.js      ← State reset (POST)
├── lib/
│   ├── bot.js        ← মূল বট লজিক
│   ├── subsource.js  ← SubSource API client
│   ├── telegram.js   ← Telegram API helper
│   ├── formatter.js  ← Message formatter
│   └── state.js      ← Vercel KV state manager
├── .env.example      ← Environment variable template
├── vercel.json       ← Cron schedule config
└── package.json
```

---

## 🚀 সেটআপ গাইড (ধাপে ধাপে)

### ধাপ ১ — Telegram Bot তৈরি করুন

1. Telegram এ **@BotFather** খুলুন
2. `/newbot` পাঠান
3. বটের নাম ও username দিন (username শেষে `bot` থাকতে হবে)
4. পাওয়া **Token** কপি করুন (এটাই `BOT_TOKEN`)

### ধাপ ২ — Channel বা Group সেটআপ

- নতুন channel বা group তৈরি করুন
- আপনার বটকে **Admin** করুন (message পোস্ট করার permission দিন)
- Channel হলে: `@channel_username` নিন
- Group হলে: Chat ID দরকার (নিচে দেখুন)

**Group Chat ID বের করার উপায়:**
```
https://api.telegram.org/bot<BOT_TOKEN>/getUpdates
```
Group এ একটি মেসেজ পাঠান, তারপর উপরের URL থেকে `"chat":{"id":` এর মানটি নিন।

### ধাপ ৩ — Vercel Account তৈরি ও Deploy

1. [vercel.com](https://vercel.com) এ GitHub দিয়ে সাইন আপ করুন
2. এই প্রজেক্ট GitHub এ push করুন:
   ```bash
   git init
   git add .
   git commit -m "initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/subtitle-bot.git
   git push -u origin main
   ```
3. Vercel dashboard এ **"Add New Project"** → আপনার repo import করুন
4. Deploy করুন (এখনো কাজ করবে না, পরের ধাপ আগে)

### ধাপ ৪ — Vercel KV (Redis) সেটআপ

Vercel এর filesystem persistent না, তাই state save করতে KV লাগে।

1. Vercel dashboard → **Storage** → **Create** → **KV**
2. নাম দিন (যেমন `subtitle-bot-kv`)
3. তৈরি হলে **"Connect Project"** → আপনার project select করুন
4. এটি স্বয়ংক্রিয়ভাবে `KV_REST_API_URL` ও `KV_REST_API_TOKEN` environment variable যোগ করবে

### ধাপ ৫ — Environment Variables সেট করুন

Vercel dashboard → আপনার project → **Settings** → **Environment Variables**

| Variable | মান |
|----------|-----|
| `BOT_TOKEN` | @BotFather থেকে পাওয়া token |
| `CHAT_ID` | `@channel_username` বা group chat ID |
| `SUBSOURCE_API_KEY` | `sk_f88feff37355e0dc46c8fc8dd1241f840065b2c0ed83f57b655b8eeeec290272` |
| `CRON_SECRET` | যেকোনো random string (নিচে দেখুন) |

**CRON_SECRET তৈরি করুন:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

এরপর **Redeploy** করুন।

### ধাপ ৬ — কাজ করছে কিনা যাচাই করুন

**Status check:**
```
https://your-app.vercel.app/api/status
```
সব ✅ দেখালে বট ready!

**ম্যানুয়ালি একবার run করুন:**
```bash
curl -X POST https://your-app.vercel.app/api/trigger \
  -H "Authorization: Bearer YOUR_CRON_SECRET"
```

---

## ⏰ Cron Schedule

### ⚠️ Vercel Hobby Plan সীমাবদ্ধতা

Vercel **Hobby (বিনামূল্যে)** plan এ cron job শুধুমাত্র **দিনে একবার** চালানো যায়।  
`vercel.json` এ এটি সেট করা আছে: `"0 0 * * *"` (রাত ১২টায় একবার)।

**বেশি ঘন ঘন চালাতে চাইলে — বিনামূল্যে বিকল্প:**

---

### ✅ বিকল্প ১: cron-job.org (সেরা — বিনামূল্যে, প্রতি মিনিটে)

1. [cron-job.org](https://cron-job.org) এ ফ্রি account খুলুন
2. **"Create cronjob"** ক্লিক করুন
3. এই সেটিংস দিন:

| সেটিং | মান |
|-------|-----|
| URL | `https://your-app.vercel.app/api/cron` |
| Schedule | প্রতি ৫ মিনিট |
| Request method | `GET` |
| Header key | `Authorization` |
| Header value | `Bearer YOUR_CRON_SECRET` |

4. Save করুন — এটাই যথেষ্ট!

---

### ✅ বিকল্প ২: GitHub Actions (বিনামূল্যে, প্রতি ৫ মিনিট)

`.github/workflows/cron.yml` ফাইল তৈরি করুন:

```yaml
name: Subtitle Bot Cron
on:
  schedule:
    - cron: '*/5 * * * *'
  workflow_dispatch:

jobs:
  trigger:
    runs-on: ubuntu-latest
    steps:
      - name: Trigger bot
        run: |
          curl -X GET "${{ secrets.VERCEL_APP_URL }}/api/cron" \
            -H "Authorization: Bearer ${{ secrets.CRON_SECRET }}"
```

GitHub repo → **Settings → Secrets** এ যোগ করুন:
- `VERCEL_APP_URL` = `https://your-app.vercel.app`
- `CRON_SECRET` = আপনার secret

---

### ✅ বিকল্প ৩: Vercel Pro ($20/মাস)

`vercel.json` এ যেকোনো schedule দিন:
```json
{ "schedule": "*/5 * * * *" }
```

---

## 🔧 API Endpoints

| Endpoint | Method | কাজ |
|----------|--------|-----|
| `/api/status` | GET | Bot health check |
| `/api/cron` | GET | Cron trigger (Vercel calls this) |
| `/api/trigger` | POST | ম্যানুয়াল run |
| `/api/reset` | POST | State reset |

---

## 📬 মেসেজ ফরম্যাট

```
🇧🇩 নতুন বাংলা সাবটাইটেল!
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

🎬 নাম: Oppenheimer (2023)
🏷 রিলিজ: BluRay.1080p
💿 মাধ্যম: Blu-ray
👤 আপলোডার: SubFan_BD
⬇️ ডাউনলোড: 142 বার
🕐 সময়: ৩ মিনিট আগে

📥 সাবটাইটেল ডাউনলোড করুন

SubSource.net
```

---

## 🔄 State Reset

যদি বট আবার শুরু থেকে করতে চান:
```bash
curl -X POST https://your-app.vercel.app/api/reset \
  -H "Authorization: Bearer YOUR_CRON_SECRET" \
  -H "Content-Type: application/json" \
  -d '{"id": 0}'
```

নির্দিষ্ট ID থেকে শুরু করতে:
```bash
-d '{"id": 99999}'
```
