# 🚛 Diesel Marketing Automation Agent

An AI-powered marketing automation system for diesel fuel suppliers that manages multi-channel promotional campaigns across Google Ads, LinkedIn, Email, WhatsApp, and Social Media platforms.

## 🌟 Features

### Multi-Channel Marketing
- **Google Ads**: Automated campaign creation and management for industrial targeting
- **LinkedIn Ads**: Professional B2B campaigns with industry-specific targeting
- **Email Campaigns**: Personalized email marketing with HTML templates
- **WhatsApp/SMS**: Bulk messaging with automated responses
- **Social Media**: Scheduled posts on LinkedIn, Facebook, Twitter, Instagram

### Industry-Specific Targeting
- 🏭 **Factories & Manufacturing Plants**
- 🌾 **Agricultural Estates & Plantations**
- ⚓ **Shipyards & Marine Operations**
- 🏗️ **Construction Contractors**
- 🛢️ **Upstream Oil & Gas Operations**
- 🏭 **Downstream Refining & Processing**

### Analytics & Optimization
- Real-time click tracking and conversion monitoring
- Geographic distribution analysis
- Campaign performance optimization
- AI-powered budget allocation
- Daily/weekly reporting with recommendations

### Lead Management
- Automated lead discovery from multiple sources
- Industry-specific lead generation
- Contact information management
- Lead scoring and prioritization

## 🚀 Quick Start

### Prerequisites
- Node.js 14+ installed
- Git for version control

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd "Automate Promoter"
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env
```

4. **Configure your API credentials** in `.env`:
```env
# Google Ads API
GOOGLE_ADS_CLIENT_ID=your_google_ads_client_id
GOOGLE_ADS_DEVELOPER_TOKEN=your_google_ads_developer_token
GOOGLE_ADS_REFRESH_TOKEN=your_google_ads_refresh_token
GOOGLE_ADS_CUSTOMER_ID=your_google_ads_customer_id

# LinkedIn Ads API
LINKEDIN_CLIENT_ID=your_linkedin_client_id
LINKEDIN_CLIENT_SECRET=your_linkedin_client_secret
LINKEDIN_ACCESS_TOKEN=your_linkedin_access_token

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

# WhatsApp/SMS (Twilio)
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=+1234567890

# Business Configuration
BUSINESS_URL=https://maps.app.goo.gl/ZYDJPbBQhf7BvisK9
TRACKING_DOMAIN=yourdomain.com
PORT=3000
```

5. **Start the application**
```bash
npm run dev
```

6. **Access the dashboard**
Open your browser and navigate to `http://localhost:3000`

## 📊 Dashboard Features

### Real-time Analytics
- Live click tracking from all marketing channels
- Conversion rate monitoring
- Geographic distribution of leads
- Industry performance breakdown

### Campaign Management
- Active campaign status monitoring
- Budget optimization recommendations
- Performance metrics visualization
- Automated campaign adjustments

### AI Recommendations
- Budget allocation suggestions
- Channel performance insights
- Industry-specific targeting tips
- Conversion optimization strategies

## 🔧 Configuration

### Google Ads Setup
1. Create a Google Ads account
2. Set up API access in Google Cloud Console
3. Generate client credentials
4. Add credentials to `.env` file

### LinkedIn Ads Setup
1. Create LinkedIn Developer App
2. Request Marketing Developer Platform access
3. Generate access tokens
4. Add credentials to `.env` file

### Email Setup (Gmail Example)
1. Enable 2-factor authentication
2. Generate App Password
3. Configure SMTP settings in `.env`

### WhatsApp Setup (Twilio)
1. Create Twilio account
2. Configure WhatsApp sandbox
3. Add phone number and credentials

## 📈 API Endpoints

### Analytics
```http
GET /api/analytics
```
Returns comprehensive analytics data including clicks, conversions, and performance metrics.

### Reports
```http
GET /api/report
```
Generates daily marketing report with insights and recommendations.

### Campaign Optimization
```http
POST /api/optimize
```
Triggers AI-powered campaign optimization based on performance data.

### Tracking
```http
GET /diesel-supply?source=google_ads&industry=factories
```
Tracking endpoint that redirects to business URL while capturing analytics data.

## 🤖 Automation Schedule

### Daily Tasks (8:00 AM)
- Lead discovery and database updates
- Multi-channel campaign execution
- Daily report generation
- Campaign optimization

### Optimization Tasks (Every 6 Hours)
- Performance analysis
- Budget reallocation
- Campaign adjustments
- A/B testing recommendations

## 📁 Project Structure

```
src/
├── core/
│   └── MarketingAgent.js          # Main automation engine
├── services/
│   ├── AnalyticsService.js        # Analytics and tracking
│   ├── CampaignOptimizer.js       # AI optimization engine
│   ├── ReportGenerator.js         # Daily/weekly reports
│   ├── GoogleAdsService.js        # Google Ads integration
│   ├── LinkedInAdsService.js      # LinkedIn Ads integration
│   ├── EmailCampaignService.js    # Email marketing
│   ├── WhatsAppService.js         # WhatsApp/SMS messaging
│   ├── SocialMediaService.js      # Social media management
│   └── LeadDiscoveryService.js    # Lead generation
├── index.js                       # Main application entry
public/
├── index.html                     # Dashboard UI
data/
├── marketing.db                   # SQLite database
├── leads.json                     # Lead database
└── reports/                       # Generated reports
```

## 🧪 Testing

### Run Tests
```bash
npm test
```

### Development Mode
```bash
npm run dev
```

### Production Build
```bash
npm run build
npm start
```

## 📊 Tracking & Analytics

### URL Tracking Structure
```
/diesel-supply?source={channel}&industry={target}&campaign={name}
```

### Supported Sources
- `google_ads`
- `linkedin_ads`
- `email`
- `whatsapp`
- `linkedin_post`
- `facebook_post`
- `twitter_post`

### Industry Targets
- `factories`
- `estates`
- `shipyards`
- `contractors`
- `upstream`
- `downstream`

## 🔍 Monitoring

### System Health
- Campaign status monitoring
- API rate limiting
- Error tracking and logging
- Performance metrics

### Key Metrics
- Click-through rates (CTR)
- Conversion rates
- Cost per acquisition (CPA)
- Return on ad spend (ROAS)
- Lead quality scores

## 🚨 Troubleshooting

### Common Issues

1. **API Authentication Errors**
   - Verify API credentials in `.env`
   - Check token expiration
   - Ensure proper API permissions

2. **Database Connection Issues**
   - Verify SQLite file permissions
   - Check disk space
   - Restart application

3. **Email Delivery Failures**
   - Verify SMTP credentials
   - Check email provider limits
   - Review spam filter settings

4. **WhatsApp Message Failures**
   - Verify Twilio configuration
   - Check phone number formatting
   - Review message content compliance

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the troubleshooting section
- Review API documentation

## 🔄 Updates

The system automatically:
- Discovers new leads daily
- Optimizes campaign performance
- Generates insightful reports
- Adjusts budgets based on ROI

---

**🚛 Diesel Marketing Automation Agent - Your 24/7 Marketing Partner**
"# diesel-marketing-automation" 
