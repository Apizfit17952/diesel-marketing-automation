# 🆓 Free Marketing Platforms & APIs Setup Guide

## 📧 Email Marketing (Free Tiers)

### 1. Gmail SMTP (Free)
```bash
# Setup Steps:
1. Enable 2-factor authentication on Gmail
2. Generate App Password: https://myaccount.google.com/apppasswords
3. Use these credentials in .env:
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
```

### 2. SendGrid (Free 100 emails/day)
```bash
# Setup Steps:
1. Sign up: https://sendgrid.com/
2. Verify your domain
3. Get API key from Settings > API Keys
4. Add to .env:
SENDGRID_API_KEY=SG.xxxxxx
```

### 3. Mailchimp (Free 2,000 contacts)
```bash
# Setup Steps:
1. Sign up: https://mailchimp.com/
2. Create audience list
3. Get API key from Account > API Keys
4. Add to .env:
MAILCHIMP_API_KEY=xxxxxxxxxxxxxxxxxxxx-usxx
MAILCHIMP_LIST_ID=xxxxxxxxxx
```

## 📱 SMS & WhatsApp (Free Trials)

### 1. Twilio WhatsApp (Free trial)
```bash
# Setup Steps:
1. Sign up: https://www.twilio.com/try-twilio
2. Get Account SID and Auth Token from Console
3. Get trial phone number
4. Add to .env:
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=+1xxxxxxxxxx
```

### 2. ClickSend (Free credits)
```bash
# Setup Steps:
1. Sign up: https://www.clicksend.com/
2. Get API credentials from Settings > API
3. Add to .env:
CLICKSEND_USERNAME=your_username
CLICKSEND_API_KEY=your_api_key
```

## 🌐 Social Media APIs (Free Tiers)

### 1. Facebook/Meta (Free)
```bash
# Setup Steps:
1. Create Meta for Developers app: https://developers.facebook.com/
2. Add Facebook Login product
3. Get Page Access Token
4. Add to .env:
FACEBOOK_ACCESS_TOKEN=EAxxxxxxxxxx
FACEBOOK_PAGE_ID=xxxxxxxxxx
```

### 2. Twitter API (Free tier)
```bash
# Setup Steps:
1. Apply for Twitter Developer account: https://developer.twitter.com/
2. Create new project and app
3. Get Bearer Token
4. Add to .env:
TWITTER_BEARER_TOKEN=AAAAAAAAAAAAAAAAAAAAA
```

### 3. LinkedIn (Free developer account)
```bash
# Setup Steps:
1. Create LinkedIn Developer app: https://www.linkedin.com/developers/apps/new
2. Request Marketing Developer Platform access
3. Get Client ID and Secret
4. Add to .env:
LINKEDIN_CLIENT_ID=xxxxxxxx
LINKEDIN_CLIENT_SECRET=xxxxxxxx
LINKEDIN_ACCESS_TOKEN=your_access_token
```

## 📊 Analytics (Free Tiers)

### 1. Google Analytics (Free)
```bash
# Setup Steps:
1. Create GA4 property: https://analytics.google.com/
2. Get Measurement ID
3. Add to .env:
GOOGLE_ANALYTICS_ID=G-XXXXXXXXXX
```

### 2. Mixpanel (Free 25,000 events/month)
```bash
# Setup Steps:
1. Sign up: https://mixpanel.com/
2. Create new project
3. Get Project Token
4. Add to .env:
MIXPANEL_TOKEN=xxxxxxxxxxxxxxxxxxxxx
```

## 🎯 Google Ads (Free trial credits)

### 1. Google Ads API
```bash
# Setup Steps:
1. Create Google Ads account: https://ads.google.com/
2. Set up Google Cloud project
3. Enable Google Ads API
4. Create OAuth2 credentials
5. Add to .env:
GOOGLE_ADS_CLIENT_ID=xxxxxxxxxx.apps.googleusercontent.com
GOOGLE_ADS_DEVELOPER_TOKEN=your_developer_token
GOOGLE_ADS_REFRESH_TOKEN=your_refresh_token
GOOGLE_ADS_CUSTOMER_ID=xxx-xxx-xxxx
```

## 📈 Social Media Management (Free Tiers)

### 1. Buffer (Free 3 social accounts)
```bash
# Setup Steps:
1. Sign up: https://buffer.com/
2. Get API access from Developer Portal
3. Add to .env:
BUFFER_ACCESS_TOKEN=your_buffer_token
```

### 2. Hootsuite (Free plan)
```bash
# Setup Steps:
1. Sign up: https://hootsuite.com/
2. Get API credentials from Developer Portal
3. Add to .env:
HOOTSUITE_API_KEY=your_api_key
```

## 🔍 SEO & Content Tools (Free Tiers)

### 1. Google Search Console (Free)
```bash
# Setup Steps:
1. Add property: https://search.google.com/search-console/
2. Verify domain ownership
3. Get API key from Google Cloud Console
4. Add to .env:
GOOGLE_SEARCH_CONSOLE_API_KEY=AIzaSyxxxxxxxxxxxxxxx
```

### 2. SEMrush (Free limited queries)
```bash
# Setup Steps:
1. Sign up for free account: https://www.semrush.com/
2. Get API key from Profile > API Key
3. Add to .env:
SEMRUSH_API_KEY=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

## 🚀 Quick Start Implementation

### Step 1: Configure Email (Immediate)
```bash
# Use Gmail for instant email marketing
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
```

### Step 2: Set Up Social Media (Day 1)
```bash
# Configure Facebook and Twitter first
FACEBOOK_ACCESS_TOKEN=your_token
TWITTER_BEARER_TOKEN=your_token
```

### Step 3: Add SMS/WhatsApp (Day 2)
```bash
# Set up Twilio trial
TWILIO_ACCOUNT_SID=your_sid
TWILIO_AUTH_TOKEN=your_token
TWILIO_PHONE_NUMBER=+1xxxxxxxxxx
```

### Step 4: Configure Analytics (Day 3)
```bash
# Add Google Analytics
GOOGLE_ANALYTICS_ID=G-XXXXXXXXXX
```

## 💡 Pro Tips

### Free Tier Limits:
- **Gmail SMTP**: 500 emails/day
- **SendGrid**: 100 emails/day (free)
- **Mailchimp**: 2,000 contacts (free)
- **Twilio**: $15 trial credit
- **Facebook API**: 200 calls/hour
- **Twitter API**: 500,000 tweets/month (free)
- **Google Ads**: $500 free ad credits for new accounts

### Best Practices:
1. Start with email marketing (Gmail is free and reliable)
2. Use social media APIs for organic posting
3. Leverage free trials for paid platforms
4. Monitor API usage to avoid limits
5. Use multiple platforms for redundancy

### Scaling Strategy:
1. **Week 1**: Email + Facebook + Twitter
2. **Week 2**: Add WhatsApp (Twilio trial)
3. **Week 3**: Add LinkedIn + Google Ads
4. **Week 4**: Add analytics and optimization

## 🛠️ Testing Your Setup

### Test Email:
```bash
curl -X POST http://localhost:3000/api/test-email
```

### Test Social Media:
```bash
curl -X POST http://localhost:3000/api/test-social
```

### Test SMS:
```bash
curl -X POST http://localhost:3000/api/test-sms
```

## 📞 Support Resources

### Platform Documentation:
- Gmail SMTP: https://support.google.com/mail/answer/7126229
- SendGrid API: https://docs.sendgrid.com/api-reference
- Twilio WhatsApp: https://www.twilio.com/docs/whatsapp
- Facebook API: https://developers.facebook.com/docs/
- Twitter API: https://developer.twitter.com/en/docs
- Google Ads API: https://developers.google.com/google-ads/api/docs/start

### Free Credit Links:
- Google Ads: https://ads.google.com/home/tools/credit-terms/
- SendGrid: https://sendgrid.com/pricing
- Twilio: https://www.twilio.com/try-twilio
- Mailchimp: https://mailchimp.com/pricing/marketing

This setup will give you a comprehensive free marketing automation system that can scale as your business grows!
