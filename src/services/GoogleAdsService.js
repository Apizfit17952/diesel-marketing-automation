const { GoogleAdsApi } = require('google-ads-api');
const axios = require('axios');

class GoogleAdsService {
    constructor() {
        this.client = null;
        this.initializeClient();
    }

    initializeClient() {
        try {
            this.client = new GoogleAdsApi({
                client_id: process.env.GOOGLE_ADS_CLIENT_ID,
                client_secret: process.env.GOOGLE_ADS_CLIENT_SECRET,
                developer_token: process.env.GOOGLE_ADS_DEVELOPER_TOKEN,
            });
            
            this.customerId = process.env.GOOGLE_ADS_CUSTOMER_ID;
            console.log('✅ Google Ads client initialized');
        } catch (error) {
            console.warn('⚠️  Google Ads client initialization failed:', error.message);
            this.client = null;
        }
    }

    async createCampaign(campaignData) {
        const { campaignName, keywords, industries, budget, targetUrl } = campaignData;
        
        if (!this.client) {
            console.log('🔄 Simulating Google Ads campaign creation (no API credentials)');
            return this.simulateCampaignCreation(campaignData);
        }
        
        try {
            const customer = this.client.Customer({
                customer_id: this.customerId,
                refresh_token: process.env.GOOGLE_ADS_REFRESH_TOKEN,
            });

            // Create campaign
            const campaign = await customer.campaigns.create({
                name: campaignName,
                advertising_channel_type: 'SEARCH',
                status: 'ENABLED',
                manual_cpc: {
                    enhanced_cpc_enabled: true
                },
                campaign_budget: {
                    name: `Budget for ${campaignName}`,
                    amount_micros: budget * 1000000, // Convert to micros
                    delivery_method: 'STANDARD'
                },
                network_settings: {
                    target_google_search: true,
                    target_search_network: true,
                    target_content_network: false
                },
                start_date: new Date().toISOString().split('T')[0].replace(/-/g, ''),
                ad_scheduling: {
                    schedules: [
                        {
                            day_of_week: 'MONDAY',
                            start_hour: '8',
                            start_minute: 'ZERO',
                            end_hour: '18',
                            end_minute: 'ZERO'
                        },
                        {
                            day_of_week: 'TUESDAY',
                            start_hour: '8',
                            start_minute: 'ZERO',
                            end_hour: '18',
                            end_minute: 'ZERO'
                        },
                        {
                            day_of_week: 'WEDNESDAY',
                            start_hour: '8',
                            start_minute: 'ZERO',
                            end_hour: '18',
                            end_minute: 'ZERO'
                        },
                        {
                            day_of_week: 'THURSDAY',
                            start_hour: '8',
                            start_minute: 'ZERO',
                            end_hour: '18',
                            end_minute: 'ZERO'
                        },
                        {
                            day_of_week: 'FRIDAY',
                            start_hour: '8',
                            start_minute: 'ZERO',
                            end_hour: '18',
                            end_minute: 'ZERO'
                        }
                    ]
                }
            });

            // Create ad group
            const adGroup = await customer.adGroups.create({
                campaign_id: campaign.id,
                name: `Ad Group - ${campaignName}`,
                status: 'ENABLED',
                cpc_bid_micros: 2000000 // $2.00 CPC bid
            });

            // Create keywords
            for (const keyword of keywords) {
                await customer.ad_group_criterion.create({
                    ad_group_id: adGroup.id,
                    keyword: {
                        text: keyword,
                        match_type: 'BROAD'
                    }
                });
            }

            // Create ad copy
            await customer.ad_group_ads.create({
                ad_group_id: adGroup.id,
                expanded_text_ad: {
                    headlines: [
                        'Premium Diesel Fuel Supply',
                        'Reliable Industrial Fuel',
                        'Fast Delivery Available'
                    ],
                    descriptions: [
                        'Premium diesel fuel for factories, estates, and construction. Competitive rates and reliable delivery.',
                        'Your trusted diesel fuel supplier. Serving industrial clients across Malaysia.'
                    ],
                    final_urls: [targetUrl],
                    path1: 'diesel',
                    path2: 'supply'
                }
            });

            console.log(`✅ Google Ads campaign created: ${campaignName}`);
            return { success: true, campaignId: campaign.id };
        } catch (error) {
            console.error(`❌ Error creating Google Ads campaign:`, error.message);
            throw error;
        }
    }

    simulateCampaignCreation(campaignData) {
        const { campaignName, keywords, industries, budget, targetUrl } = campaignData;
        
        console.log(`🔄 Simulating Google Ads campaign creation:`);
        console.log(`   Campaign: ${campaignName}`);
        console.log(`   Keywords: ${keywords.join(', ')}`);
        console.log(`   Industries: ${industries.join(', ')}`);
        console.log(`   Budget: $${budget}`);
        console.log(`   Target URL: ${targetUrl}`);
        
        // Simulate API delay
        return new Promise(resolve => {
            setTimeout(() => {
                resolve({ 
                    success: true, 
                    campaignId: `sim_${Date.now()}`,
                    simulated: true 
                });
            }, 1000);
        });
    }

    async updateCampaignBudget(campaignName, multiplier) {
        if (!this.client) {
            console.log(`🔄 Simulating budget update for ${campaignName}: ${multiplier > 1 ? '+' : ''}${((multiplier - 1) * 100).toFixed(0)}%`);
            return { success: true, simulated: true };
        }

        try {
            const customer = this.client.Customer({
                customer_id: this.customerId,
                refresh_token: process.env.GOOGLE_ADS_REFRESH_TOKEN,
            });

            // Find campaign by name
            const campaigns = await customer.campaigns.list({
                constraints: {
                    campaign: {
                        name: [campaignName]
                    }
                }
            });

            if (campaigns.length === 0) {
                throw new Error(`Campaign not found: ${campaignName}`);
            }

            const campaign = campaigns[0];
            const currentBudget = campaign.campaign_budget?.amount_micros || 0;
            const newBudget = Math.round(currentBudget * multiplier);

            // Update budget
            await customer.campaign_budgets.update({
                resource_name: campaign.campaign_budget.resource_name,
                amount_micros: newBudget
            });

            console.log(`✅ Budget updated for ${campaignName}: $${(newBudget / 1000000).toFixed(2)}`);
            return { success: true, newBudget };
        } catch (error) {
            console.error(`❌ Error updating campaign budget:`, error.message);
            throw error;
        }
    }

    async pauseCampaign(campaignName) {
        if (!this.client) {
            console.log(`🔄 Simulating campaign pause for ${campaignName}`);
            return { success: true, simulated: true };
        }

        try {
            const customer = this.client.Customer({
                customer_id: this.customerId,
                refresh_token: process.env.GOOGLE_ADS_REFRESH_TOKEN,
            });

            // Find campaign by name
            const campaigns = await customer.campaigns.list({
                constraints: {
                    campaign: {
                        name: [campaignName]
                    }
                }
            });

            if (campaigns.length === 0) {
                throw new Error(`Campaign not found: ${campaignName}`);
            }

            const campaign = campaigns[0];

            // Pause campaign
            await customer.campaigns.update({
                resource_name: campaign.resource_name,
                status: 'PAUSED'
            });

            console.log(`✅ Campaign paused: ${campaignName}`);
            return { success: true };
        } catch (error) {
            console.error(`❌ Error pausing campaign:`, error.message);
            throw error;
        }
    }

    async getCampaignPerformance(campaignName) {
        if (!this.client) {
            // Return simulated performance data
            return this.simulateCampaignPerformance(campaignName);
        }

        try {
            const customer = this.client.Customer({
                customer_id: this.customerId,
                refresh_token: process.env.GOOGLE_ADS_REFRESH_TOKEN,
            });

            const performance = await customer.reports.generate({
                entity: 'campaign',
                attributes: [
                    'campaign.name',
                    'campaign.status',
                    'campaign.advertising_channel_type'
                ],
                metrics: [
                    'clicks',
                    'impressions',
                    'ctr',
                    'average_cpc',
                    'cost',
                    'conversions',
                    'conversion_rate'
                ],
                segments: [
                    'date'
                ],
                date_range: 'LAST_7_DAYS',
                constraints: {
                    campaign: {
                        name: [campaignName]
                    }
                }
            });

            return performance[0] || null;
        } catch (error) {
            console.error(`❌ Error getting campaign performance:`, error.message);
            return this.simulateCampaignPerformance(campaignName);
        }
    }

    simulateCampaignPerformance(campaignName) {
        // Generate realistic-looking performance data
        const clicks = Math.floor(Math.random() * 100) + 10;
        const impressions = clicks * Math.floor(Math.random() * 20) + 10;
        const cost = clicks * (Math.random() * 3 + 1);
        const conversions = Math.floor(clicks * (Math.random() * 0.05 + 0.01));

        return {
            'campaign.name': campaignName,
            clicks: clicks,
            impressions: impressions,
            ctr: (clicks / impressions * 100).toFixed(2),
            average_cpc: (cost / clicks).toFixed(2),
            cost: cost.toFixed(2),
            conversions: conversions,
            conversion_rate: (conversions / clicks * 100).toFixed(2),
            simulated: true
        };
    }

    async createIndustryKeywords(industry) {
        const keywordTemplates = {
            factories: [
                'industrial diesel fuel',
                'factory diesel supply',
                'manufacturing fuel delivery',
                'industrial fuel supplier',
                'factory fuel services'
            ],
            estates: [
                'agricultural diesel',
                'estate fuel supply',
                'plantation diesel delivery',
                'agricultural fuel supplier',
                'estate fuel services'
            ],
            shipyards: [
                'marine diesel fuel',
                'shipyard fuel supply',
                'marine fuel delivery',
                'shipyard fuel supplier',
                'marine diesel services'
            ],
            contractors: [
                'construction diesel',
                'contractor fuel supply',
                'heavy equipment diesel',
                'construction fuel delivery',
                'contractor fuel services'
            ],
            upstream: [
                'oil gas diesel',
                'upstream fuel supply',
                'petroleum diesel delivery',
                'upstream fuel supplier',
                'oil gas fuel services'
            ],
            downstream: [
                'refinery diesel',
                'downstream fuel supply',
                'processing diesel delivery',
                'downstream fuel supplier',
                'refinery fuel services'
            ]
        };

        return keywordTemplates[industry] || [];
    }
}

module.exports = GoogleAdsService;
