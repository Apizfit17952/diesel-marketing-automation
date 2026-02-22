# 🚀 Diesel Marketing Automation - Setup Guide

## ✅ System Status: RUNNING

Your AI Marketing Automation Agent is now running with enhanced free platform services!

### 🌐 Access Points
- **Dashboard**: http://localhost:3000
- **Analytics API**: http://localhost:3000/api/analytics  
- **Daily Report**: http://localhost:3000/api/report
- **Platform Status**: http://localhost:3000/api/platform-status

### 📧 Email Services Status
- **SendGrid**: ❌ Failed (API key not configured)
- **Mailchimp**: ❌ Failed (API key not configured)  
- **Fallback (Gmail SMTP)**: ✅ Available

### 📱 Social Media Services Status
- **Facebook**: ❌ Failed (Access token not configured)
- **Twitter**: ❌ Failed (Bearer token not configured)

## 🔧 Quick Setup Instructions

### 1. Configure Email Services (Immediate)

#### Option A: Gmail SMTP (Free & Recommended)
```bash
# Edit .env file:
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
```

#### Option B: SendGrid (Free 100 emails/day)
1. Sign up: https://sendgrid.com/
2. Get API key from Settings > API Keys
3. Add to .env: `SENDGRID_API_KEY=SG.xxxxxx`

#### Option C: Mailchimp (Free 2,000 contacts)
1. Sign up: https://mailchimp.com/
2. Get API key from Account > API Keys
3. Add to .env: `MAILCHIMP_API_KEY=xxxxxxxxxxxxxxxxxxxx-usxx`

### 2. Configure Social Media APIs

#### Facebook/Meta
1. Create app: https://developers.facebook.com/
2. Get Page Access Token
3. Add to .env:
   ```
   FACEBOOK_ACCESS_TOKEN=EAxxxxxxxxxx
   FACEBOOK_PAGE_ID=xxxxxxxxxx
   ```

#### Twitter
1. Apply for developer account: https://developer.twitter.com/
2. Create app and get Bearer Token
3. Add to .env: `TWITTER_BEARER_TOKEN=AAAAAAAAAAAAAAAAAAAAA`

### 3. Configure WhatsApp/SMS (Optional)

#### Twilio WhatsApp (Free trial credits)
1. Sign up: https://www.twilio.com/try-twilio
2. Get credentials from Console
3. Add to .env:
   ```
   TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxx
   TWILIO_AUTH_TOKEN=your_auth_token
   TWILIO_PHONE_NUMBER=+1xxxxxxxxxx
   ```

## 🧪 Test Your Setup

### Test Email Services
```bash
curl -X POST http://localhost:3000/api/test-email \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"test@example.com\"}"
```

### Test Social Media
```bash
# Test Facebook
curl -X POST http://localhost:3000/api/test-social \
  -H "Content-Type: application/json" \
  -d "{\"platform\":\"facebook\",\"content\":\"Test post\"}"

# Test Twitter  
curl -X POST http://localhost:3000/api/test-social \
  -H "Content-Type: application/json" \
  -d "{\"platform\":\"twitter\",\"content\":\"Test tweet\"}"
```

### Create Industry-Specific Campaigns
```bash
# Create posts for factories
curl http://localhost:3000/api/industry-posts/factories

# Create posts for estates
curl http://localhost:3000/api/industry-posts/estates

# Create posts for shipyards
curl http://localhost:3000/api/industry-posts/shipyards
```

## 📊 Available Features

### ✅ Working Now (No Setup Required)
- **Analytics Dashboard**: Real-time traffic tracking
- **Campaign Optimization**: Automatic budget adjustments
- **Daily Reports**: Automated performance summaries
- **Lead Discovery**: Industry-specific lead generation
- **Industry Targeting**: Factories, estates, shipyards, contractors

### 🔄 Ready to Use (After API Setup)
- **Email Marketing**: SendGrid, Mailchimp, Gmail SMTP
- **Social Media**: Facebook, Twitter posts
- **WhatsApp Messaging**: Twilio integration
- **SMS Campaigns**: Clicksend integration

### 📈 Advanced Features
- **Google Ads API**: Campaign management
- **LinkedIn Ads API**: Professional targeting
- **SEO Tools**: Google Search Console, SEMrush
- **Social Management**: Buffer, Hootsuite

## 🎯 Industry-Specific Campaigns

The system includes pre-configured campaigns for:

### 🏭 Manufacturing Plants
- Target: Factory managers, procurement officers
- Content: Reliable fuel supply for production lines
- Keywords: manufacturing, industrial fuel, production

### 🌾 Agricultural Estates  
- Target: Estate managers, agricultural operations
- Content: Specialized fuel for farming equipment
- Keywords: agriculture, estate, farm fuel

### ⚓ Shipyards & Marine
- Target: Shipyard managers, maritime operations
- Content: Marine diesel fuel supply
- Keywords: marine, shipyard, maritime fuel

### 🏗️ Construction Sites
- Target: Site managers, contractors
- Content: On-site fuel delivery for construction
- Keywords: construction, contractor, building

## 📱 Mobile Access

Access your dashboard from any device:
- **Desktop**: http://localhost:3000
- **Mobile**: Optimized responsive design
- **Tablet**: Touch-friendly interface

## 🔍 Monitoring & Analytics

### Real-Time Metrics
- Click tracking by source
- Geographic distribution
- Industry performance
- Engagement trends

### Daily Reports
- Campaign performance summary
- Optimization recommendations
- Lead generation statistics
- Traffic source analysis

### Automated Optimization
- Budget adjustments based on performance
- Campaign pausing for low performers
- Budget increases for high performers
- Industry-specific targeting optimization

## 🚀 Next Steps

1. **Configure Email** (5 minutes) - Set up Gmail SMTP or SendGrid
2. **Test Email** (2 minutes) - Send test email to verify setup
3. **Configure Social** (10 minutes) - Set up Facebook/Twitter APIs
4. **Test Social** (2 minutes) - Create test posts
5. **Launch Campaign** (1 minute) - Start industry-specific campaigns

## 📞 Support & Resources

### Documentation
- **Full Guide**: FREE_PLATFORMS_GUIDE.md
- **API Reference**: Check endpoints in src/index.js
- **Service Configs**: See src/services/ directory

### Free Platform Limits
- **Gmail SMTP**: 500 emails/day
- **SendGrid**: 100 emails/day (free tier)
- **Mailchimp**: 2,000 contacts (free tier)
- **Twilio**: $15 trial credit
- **Facebook API**: 200 calls/hour
- **Twitter API**: 500,000 tweets/month (free tier)

### Troubleshooting
- **Email not working**: Check SMTP credentials in .env
- **Social media errors**: Verify API tokens are correct
- **Server issues**: Restart with `npm run dev`
- **Database errors**: Check data/ directory permissions

---

**🎉 Your AI Marketing Automation Agent is ready!**

Start by configuring email services, then gradually add social media platforms as needed. The system will automatically optimize campaigns and provide daily insights to maximize your diesel fuel business reach.
