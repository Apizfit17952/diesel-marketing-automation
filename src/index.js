require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const cron = require('node-cron');

const MarketingAgent = require('./core/MarketingAgent');
const AnalyticsService = require('./services/AnalyticsService');
const CampaignOptimizer = require('./services/CampaignOptimizer');
const ReportGenerator = require('./services/ReportGenerator');
const EnhancedEmailService = require('./services/EnhancedEmailService');
const FacebookService = require('./services/FacebookService');
const TwitterService = require('./services/TwitterService');
const OpenAIService = require('./services/OpenAIService');
const EnhancedAIService = require('./services/EnhancedAIService');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net"],
            scriptSrcElem: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net"],
            scriptSrcAttr: ["'unsafe-inline'"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
            styleSrcElem: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
            styleSrcAttr: ["'unsafe-inline'"],
            fontSrc: ["'self'", "https://fonts.gstatic.com"],
            imgSrc: ["'self'", "data:", "https:"],
            connectSrc: ["'self'", "https://cdn.jsdelivr.net"],
            objectSrc: ["'none'"],
            mediaSrc: ["'self'"],
            frameSrc: ["'none'"],
            childSrc: ["'none'"],
            workerSrc: ["'self'"],
            manifestSrc: ["'self'"],
            upgradeInsecureRequests: []
        }
    },
    crossOriginEmbedderPolicy: false
}));
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Initialize services
const marketingAgent = new MarketingAgent();
const analyticsService = new AnalyticsService();
const campaignOptimizer = new CampaignOptimizer();
const reportGenerator = new ReportGenerator();
const enhancedEmailService = new EnhancedEmailService();
const facebookService = new FacebookService();
const twitterService = new TwitterService();
const openAIService = new OpenAIService();
const enhancedAIService = new EnhancedAIService();

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.get('/diesel-supply', (req, res) => {
    // Track the click
    analyticsService.trackClick(req.query);
    
    // Redirect to business URL
    res.redirect(process.env.BUSINESS_URL || 'https://maps.app.goo.gl/ZYDJPbBQhf7BvisK9');
});

app.get('/api/analytics', async (req, res) => {
    try {
        const analytics = await analyticsService.getAnalytics();
        res.json(analytics);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/report', async (req, res) => {
    try {
        const report = await reportGenerator.generateDailyReport();
        res.json(report);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/optimize', async (req, res) => {
    try {
        await campaignOptimizer.optimizeCampaigns();
        res.json({ message: 'Campaign optimization completed' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// New API endpoints for free platforms
app.post('/api/test-email', async (req, res) => {
    try {
        const { email } = req.body;
        const testResults = await enhancedEmail.testAllServices();
        res.json({ 
            message: 'Email services tested',
            results: testResults,
            testEmail: email || 'test@example.com'
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/send-campaign', async (req, res) => {
    try {
        const campaignData = req.body;
        const result = await enhancedEmail.sendCampaign(campaignData);
        res.json({ 
            message: 'Campaign sent successfully',
            result: result
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/test-social', async (req, res) => {
    try {
        const { platform, content } = req.body;
        let result;
        
        switch (platform) {
            case 'facebook':
                result = await facebookService.createPost({
                    platform: 'facebook',
                    content: content || 'Test post from Diesel Marketing Automation',
                    hashtags: ['DieselFuel', 'Marketing']
                });
                break;
            case 'twitter':
                result = await twitterService.createPost({
                    platform: 'twitter',
                    content: content || 'Test tweet from Diesel Marketing Automation 🚛',
                    hashtags: ['DieselFuel', 'Marketing']
                });
                break;
            default:
                throw new Error('Unsupported platform');
        }
        
        res.json({ 
            message: 'Social media post created',
            result: result
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/create-social-campaign', async (req, res) => {
    try {
        const { industry } = req.body;
        const results = {};
        
        // Create posts on all platforms
        const facebookResult = await facebookService.createIndustrySpecificPosts(industry);
        const twitterResult = await twitterService.createIndustrySpecificPosts(industry);
        
        results.facebook = facebookResult;
        results.twitter = twitterResult;
        
        res.json({ 
            message: 'Social media campaign created',
            results: results
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/platform-status', async (req, res) => {
    try {
        const status = {
            email: await enhancedEmail.testAllServices(),
            facebook: await facebookService.testConnection(),
            twitter: await twitterService.testConnection(),
            analytics: '✅ Working',
            optimization: '✅ Working'
        };
        
        res.json(status);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/industry-posts/:industry', async (req, res) => {
    try {
        const { industry } = req.params;
        const posts = {
            facebook: await facebookService.createIndustrySpecificPosts(industry),
            twitter: await twitterService.createIndustrySpecificPosts(industry)
        };
        
        res.json({ industry, posts });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// OpenAI API endpoints
app.post('/api/generate-content', async (req, res) => {
    try {
        const { industry, contentType = 'social' } = req.body;
        const result = await openaiService.generateMarketingContent(industry, contentType);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/generate-campaign', async (req, res) => {
    try {
        const { industry, targetAudience } = req.body;
        const result = await openaiService.generateIndustrySpecificCampaign(industry, targetAudience);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/optimize-content', async (req, res) => {
    try {
        const { content, objective = 'engagement' } = req.body;
        const result = await openaiService.optimizeContent(content, objective);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/generate-personalized-email', async (req, res) => {
    try {
        const { leadData, campaignType = 'introductory' } = req.body;
        const result = await openaiService.generatePersonalizedEmail(leadData, campaignType);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/analyze-campaign', async (req, res) => {
    try {
        const { campaignData, metrics } = req.body;
        const result = await openaiService.analyzeCampaignPerformance(campaignData, metrics);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/generate-social-variations', async (req, res) => {
    try {
        const { baseContent, platforms = ['facebook', 'twitter', 'linkedin'] } = req.body;
        const result = await openaiService.generateSocialMediaVariations(baseContent, platforms);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Enhanced AI Content Generation
app.post('/api/enhanced-generate-content', async (req, res) => {
    try {
        const { industry, contentType, platform } = req.body;
        const result = await enhancedAIService.generateMarketingContent(industry, contentType, platform);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Enhanced Ad Copy Generation
app.post('/api/generate-optimized-ad', async (req, res) => {
    try {
        const { industry, targetAudience, platform } = req.body;
        const result = await enhancedAIService.generateOptimizedAdCopy(industry, targetAudience, platform);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Multi-Platform Social Media Campaign
app.post('/api/generate-social-campaign', async (req, res) => {
    try {
        const { industry, platforms } = req.body;
        const result = await enhancedAIService.generateSocialMediaCampaign(industry, platforms);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Industry Insights Generation
app.post('/api/generate-industry-insights', async (req, res) => {
    try {
        const { industry } = req.body;
        const result = await enhancedAIService.generateIndustryInsights(industry);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Conversion Optimization
app.post('/api/optimize-conversions', async (req, res) => {
    try {
        const { campaignData } = req.body;
        const result = await enhancedAIService.generateConversionOptimization(campaignData);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Test All AI Platforms
app.get('/api/test-enhanced-ai', async (req, res) => {
    try {
        const results = await enhancedAIService.testAllPlatforms();
        res.json(results);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// OpenAI Test (existing)
app.get('/api/test-openai', async (req, res) => {
    try {
        const result = await openaiService.testConnection();
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Scheduled tasks
cron.schedule('0 8 * * *', async () => {
    console.log('Running daily marketing tasks...');
    try {
        await marketingAgent.runDailyPromotion();
        await campaignOptimizer.optimizeCampaigns();
        await reportGenerator.generateDailyReport();
        console.log('Daily tasks completed successfully');
    } catch (error) {
        console.error('Error in daily tasks:', error);
    }
});

cron.schedule('0 */6 * * *', async () => {
    console.log('Running campaign optimization...');
    try {
        await campaignOptimizer.optimizeCampaigns();
    } catch (error) {
        console.error('Error in campaign optimization:', error);
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Diesel Marketing Automation Agent running on port ${PORT}`);
    console.log(`📊 Dashboard: http://localhost:${PORT}`);
    console.log(`📈 Analytics: http://localhost:${PORT}/api/analytics`);
    console.log(`📋 Daily Report: http://localhost:${PORT}/api/report`);
    console.log(`🔧 Platform Status: http://localhost:${PORT}/api/platform-status`);
    console.log(`📧 Test Email: POST http://localhost:${PORT}/api/test-email`);
    console.log(`📱 Test Social: POST http://localhost:${PORT}/api/test-social`);
    console.log(`🎯 Industry Posts: http://localhost:${PORT}/api/industry-posts/factories`);
    console.log(`🤖 OpenAI Test: http://localhost:${PORT}/api/test-openai`);
    console.log(`🚀 Enhanced AI: POST http://localhost:${PORT}/api/enhanced-generate-content`);
    console.log(`📈 Optimized Ads: POST http://localhost:${PORT}/api/generate-optimized-ad`);
    console.log(`📱 Social Campaign: POST http://localhost:${PORT}/api/generate-social-campaign`);
    console.log(`💡 Industry Insights: POST http://localhost:${PORT}/api/generate-industry-insights`);
    console.log(`🎯 Conversion Opt: POST http://localhost:${PORT}/api/optimize-conversions`);
    console.log(`🧪 Test All AI: GET http://localhost:${PORT}/api/test-enhanced-ai`);
});

module.exports = app;
