const AnalyticsService = require('./AnalyticsService');
const GoogleAdsService = require('./GoogleAdsService');
const LinkedInAdsService = require('./LinkedInAdsService');

class CampaignOptimizer {
    constructor() {
        this.analytics = new AnalyticsService();
        this.googleAds = new GoogleAdsService();
        this.linkedinAds = new LinkedInAdsService();
        
        // Optimization thresholds
        this.thresholds = {
            minClicks: 10,
            minConversionRate: 2.0, // 2%
            maxCostPerClick: 5.0, // $5
            budgetAdjustmentFactor: 0.2 // 20% adjustment
        };
    }

    async optimizeCampaigns() {
        console.log('🎯 Starting campaign optimization...');
        
        try {
            // Get current performance data
            const analytics = await this.analytics.getAnalytics();
            const campaignPerformance = await this.getCampaignPerformance();
            
            // Analyze and optimize each platform
            const googleOptimizations = await this.optimizeGoogleAds(campaignPerformance.google || []);
            const linkedinOptimizations = await this.optimizeLinkedInAds(campaignPerformance.linkedin || []);
            
            // Generate optimization recommendations
            const recommendations = this.generateRecommendations(analytics, campaignPerformance);
            
            // Apply optimizations
            await this.applyOptimizations(googleOptimizations, linkedinOptimizations);
            
            console.log('✅ Campaign optimization completed');
            return {
                google: googleOptimizations,
                linkedin: linkedinOptimizations,
                recommendations
            };
        } catch (error) {
            console.error('❌ Error in campaign optimization:', error);
            throw error;
        }
    }

    async getCampaignPerformance() {
        // This would typically fetch data from Google Ads and LinkedIn APIs
        // For now, we'll simulate with sample data
        return {
            google: [
                {
                    campaignName: 'Diesel Supply - factories',
                    clicks: 45,
                    conversions: 2,
                    cost: 125.50,
                    costPerClick: 2.79,
                    conversionRate: 4.44
                },
                {
                    campaignName: 'Diesel Supply - estates',
                    clicks: 23,
                    conversions: 0,
                    cost: 89.30,
                    costPerClick: 3.88,
                    conversionRate: 0
                },
                {
                    campaignName: 'Diesel Supply - shipyards',
                    clicks: 67,
                    conversions: 5,
                    cost: 201.00,
                    costPerClick: 3.00,
                    conversionRate: 7.46
                }
            ],
            linkedin: [
                {
                    campaignName: 'Diesel Supply - contractors',
                    clicks: 34,
                    conversions: 1,
                    cost: 187.00,
                    costPerClick: 5.50,
                    conversionRate: 2.94
                },
                {
                    campaignName: 'Diesel Supply - upstream',
                    clicks: 12,
                    conversions: 0,
                    cost: 84.00,
                    costPerClick: 7.00,
                    conversionRate: 0
                }
            ]
        };
    }

    async optimizeGoogleAds(campaigns) {
        const optimizations = [];
        
        for (const campaign of campaigns) {
            const optimization = this.analyzeCampaign(campaign, 'google');
            if (optimization.action !== 'maintain') {
                optimizations.push(optimization);
                
                try {
                    await this.applyGoogleAdsOptimization(campaign, optimization);
                } catch (error) {
                    console.error(`❌ Error applying Google Ads optimization for ${campaign.campaignName}:`, error.message);
                }
            }
        }
        
        return optimizations;
    }

    async optimizeLinkedInAds(campaigns) {
        const optimizations = [];
        
        for (const campaign of campaigns) {
            const optimization = this.analyzeCampaign(campaign, 'linkedin');
            if (optimization.action !== 'maintain') {
                optimizations.push(optimization);
                
                try {
                    await this.applyLinkedInAdsOptimization(campaign, optimization);
                } catch (error) {
                    console.error(`❌ Error applying LinkedIn Ads optimization for ${campaign.campaignName}:`, error.message);
                }
            }
        }
        
        return optimizations;
    }

    analyzeCampaign(campaign, platform) {
        const { clicks, conversions, costPerClick, conversionRate } = campaign;
        
        // High performing campaign - increase budget
        if (clicks >= this.thresholds.minClicks && 
            conversionRate >= this.thresholds.minConversionRate && 
            costPerClick <= this.thresholds.maxCostPerClick) {
            
            return {
                campaignName: campaign.campaignName,
                platform,
                action: 'increase_budget',
                reason: 'High performance with good conversion rate',
                suggestedBudgetChange: '+25%',
                currentMetrics: { clicks, conversions, costPerClick, conversionRate }
            };
        }
        
        // Low performing campaign - decrease budget or pause
        if (clicks >= this.thresholds.minClicks && 
            (conversionRate < this.thresholds.minConversionRate || costPerClick > this.thresholds.maxCostPerClick)) {
            
            if (costPerClick > this.thresholds.maxCostPerClick * 1.5) {
                return {
                    campaignName: campaign.campaignName,
                    platform,
                    action: 'pause',
                    reason: 'Cost per click too high',
                    suggestedBudgetChange: '-100%',
                    currentMetrics: { clicks, conversions, costPerClick, conversionRate }
                };
            } else {
                return {
                    campaignName: campaign.campaignName,
                    platform,
                    action: 'decrease_budget',
                    reason: 'Low conversion rate or high cost',
                    suggestedBudgetChange: '-30%',
                    currentMetrics: { clicks, conversions, costPerClick, conversionRate }
                };
            }
        }
        
        // Not enough data - maintain current settings
        return {
            campaignName: campaign.campaignName,
            platform,
            action: 'maintain',
            reason: 'Insufficient data for optimization',
            suggestedBudgetChange: '0%',
            currentMetrics: { clicks, conversions, costPerClick, conversionRate }
        };
    }

    async applyGoogleAdsOptimization(campaign, optimization) {
        console.log(`🔄 Applying Google Ads optimization: ${optimization.action} for ${campaign.campaignName}`);
        
        // This would integrate with Google Ads API
        switch (optimization.action) {
            case 'increase_budget':
                // Increase budget by 25%
                await this.googleAds.updateCampaignBudget(campaign.campaignName, 1.25);
                break;
            case 'decrease_budget':
                // Decrease budget by 30%
                await this.googleAds.updateCampaignBudget(campaign.campaignName, 0.7);
                break;
            case 'pause':
                // Pause the campaign
                await this.googleAds.pauseCampaign(campaign.campaignName);
                break;
        }
    }

    async applyLinkedInAdsOptimization(campaign, optimization) {
        console.log(`🔄 Applying LinkedIn Ads optimization: ${optimization.action} for ${campaign.campaignName}`);
        
        // This would integrate with LinkedIn Ads API
        switch (optimization.action) {
            case 'increase_budget':
                // Increase budget by 25%
                await this.linkedinAds.updateCampaignBudget(campaign.campaignName, 1.25);
                break;
            case 'decrease_budget':
                // Decrease budget by 30%
                await this.linkedinAds.updateCampaignBudget(campaign.campaignName, 0.7);
                break;
            case 'pause':
                // Pause the campaign
                await this.linkedinAds.pauseCampaign(campaign.campaignName);
                break;
        }
    }

    generateRecommendations(analytics, campaignPerformance) {
        const recommendations = [];
        
        // Analyze top performing sources
        const topSource = analytics.summary.top_source;
        if (topSource && topSource !== 'N/A') {
            recommendations.push({
                type: 'budget_allocation',
                priority: 'high',
                title: `Increase budget for ${topSource}`,
                description: `${topSource} is your top performing source. Consider allocating more budget to this channel.`,
                action: 'increase_budget',
                suggestedChange: '+20%'
            });
        }
        
        // Analyze top performing industries
        const topIndustry = analytics.summary.top_industry;
        if (topIndustry && topIndustry !== 'N/A') {
            recommendations.push({
                type: 'targeting',
                priority: 'medium',
                title: `Focus on ${topIndustry} industry`,
                description: `${topIndustry} industry shows highest engagement. Create specialized campaigns for this segment.`,
                action: 'create_specialized_campaign',
                suggestedChange: 'New campaign targeting'
            });
        }
        
        // Check overall conversion rate
        if (analytics.summary.conversion_rate < this.thresholds.minConversionRate) {
            recommendations.push({
                type: 'creative_optimization',
                priority: 'high',
                title: 'Improve ad creative and landing page',
                description: `Overall conversion rate is ${analytics.summary.conversion_rate}%. Consider improving ad copy, images, and landing page experience.`,
                action: 'a_b_test',
                suggestedChange: 'Test new ad variations'
            });
        }
        
        // Check for underperforming campaigns
        const allCampaigns = [...(campaignPerformance.google || []), ...(campaignPerformance.linkedin || [])];
        const underperforming = allCampaigns.filter(c => c.conversionRate < 1.0 && c.clicks >= 10);
        
        if (underperforming.length > 0) {
            recommendations.push({
                type: 'campaign_cleanup',
                priority: 'medium',
                title: 'Review underperforming campaigns',
                description: `${underperforming.length} campaigns have conversion rates below 1%. Consider pausing or reconfiguring these campaigns.`,
                action: 'review_campaigns',
                suggestedChange: 'Pause or optimize low performers'
            });
        }
        
        return recommendations;
    }

    async applyOptimizations(googleOptimizations, linkedinOptimizations) {
        const allOptimizations = [...googleOptimizations, ...linkedinOptimizations];
        
        console.log(`📊 Applied ${allOptimizations.length} optimizations:`);
        allOptimizations.forEach(opt => {
            console.log(`   - ${opt.campaignName}: ${opt.action} (${opt.reason})`);
        });
    }
}

module.exports = CampaignOptimizer;
