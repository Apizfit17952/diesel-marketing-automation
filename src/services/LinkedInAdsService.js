const axios = require('axios');

class LinkedInAdsService {
    constructor() {
        this.clientId = process.env.LINKEDIN_CLIENT_ID;
        this.clientSecret = process.env.LINKEDIN_CLIENT_SECRET;
        this.accessToken = process.env.LINKEDIN_ACCESS_TOKEN;
        this.baseURL = 'https://api.linkedin.com/rest';
        
        this.initializeClient();
    }

    initializeClient() {
        if (this.accessToken) {
            console.log('✅ LinkedIn Ads client initialized');
        } else {
            console.warn('⚠️  LinkedIn Ads credentials not found - using simulation mode');
        }
    }

    async createCampaign(campaignData) {
        const { campaignName, industries, budget, targetUrl, audience } = campaignData;
        
        if (!this.accessToken) {
            return this.simulateCampaignCreation(campaignData);
        }

        try {
            // Get account ID (you'd typically store this or get it from environment)
            const accountId = await this.getAccountId();
            
            // Create campaign
            const campaign = await this.makeRequest('POST', '/adCampaigns', {
                name: campaignName,
                account: `urn:li:sponsoredAccount:${accountId}`,
                status: 'ACTIVE',
                type: 'TEXT_AD',
                budget: {
                    amount: budget * 100, // LinkedIn uses cents
                    currency: 'USD'
                },
                runSchedule: {
                    start: Date.now(),
                    end: Date.now() + (30 * 24 * 60 * 60 * 1000) // 30 days
                },
                targeting: {
                    included: [
                        {
                            targetingType: 'INDUSTRIES',
                            values: industries.map(industry => this.getIndustryCode(industry))
                        },
                        {
                            targetingType: 'JOB_SENIORITIES',
                            values: audience.jobTitles.map(title => this.getJobSeniorityCode(title))
                        },
                        {
                            targetingType: 'COMPANY_SIZES',
                            values: audience.companySize.map(size => this.getCompanySizeCode(size))
                        }
                    ]
                },
                locale: {
                    country: 'MY', // Malaysia
                    language: 'en'
                }
            });

            // Create creative
            const creative = await this.makeRequest('POST', '/adCreatives', {
                account: `urn:li:sponsoredAccount:${accountId}`,
                campaign: campaign.id,
                type: 'SPONSORED_UPDATE',
                reference: {
                    share: {
                        comment: `🚛 Premium diesel fuel supply for ${industries.join(', ')} industries. Reliable delivery, competitive rates. Contact us today!`,
                        shareMediaCategory: 'NONE',
                        content: {
                            title: 'Premium Diesel Fuel Supply',
                            description: 'Reliable diesel fuel delivery for industrial operations',
                            entity: targetUrl
                        }
                    }
                }
            });

            console.log(`✅ LinkedIn Ads campaign created: ${campaignName}`);
            return { success: true, campaignId: campaign.id };
        } catch (error) {
            console.error(`❌ Error creating LinkedIn Ads campaign:`, error.message);
            throw error;
        }
    }

    simulateCampaignCreation(campaignData) {
        const { campaignName, industries, budget, targetUrl, audience } = campaignData;
        
        console.log(`🔄 Simulating LinkedIn Ads campaign creation:`);
        console.log(`   Campaign: ${campaignName}`);
        console.log(`   Industries: ${industries.join(', ')}`);
        console.log(`   Budget: $${budget}`);
        console.log(`   Target URL: ${targetUrl}`);
        console.log(`   Job Titles: ${audience.jobTitles.join(', ')}`);
        console.log(`   Company Sizes: ${audience.companySize.join(', ')}`);
        
        return new Promise(resolve => {
            setTimeout(() => {
                resolve({ 
                    success: true, 
                    campaignId: `linkedin_sim_${Date.now()}`,
                    simulated: true 
                });
            }, 1200);
        });
    }

    async updateCampaignBudget(campaignName, multiplier) {
        if (!this.accessToken) {
            console.log(`🔄 Simulating LinkedIn budget update for ${campaignName}: ${multiplier > 1 ? '+' : ''}${((multiplier - 1) * 100).toFixed(0)}%`);
            return { success: true, simulated: true };
        }

        try {
            const accountId = await this.getAccountId();
            
            // Find campaign by name
            const campaigns = await this.makeRequest('GET', `/adCampaigns?q=search&search=(account:(urn:li:sponsoredAccount:${accountId}),name:${campaignName})`);
            
            if (!campaigns.elements || campaigns.elements.length === 0) {
                throw new Error(`Campaign not found: ${campaignName}`);
            }

            const campaign = campaigns.elements[0];
            const currentBudget = campaign.budget.amount;
            const newBudget = Math.round(currentBudget * multiplier);

            // Update budget
            await this.makeRequest('PATCH', `/adCampaigns/${campaign.id.split(':').pop()}`, {
                budget: {
                    amount: newBudget
                }
            });

            console.log(`✅ LinkedIn budget updated for ${campaignName}: $${(newBudget / 100).toFixed(2)}`);
            return { success: true, newBudget };
        } catch (error) {
            console.error(`❌ Error updating LinkedIn campaign budget:`, error.message);
            throw error;
        }
    }

    async pauseCampaign(campaignName) {
        if (!this.accessToken) {
            console.log(`🔄 Simulating LinkedIn campaign pause for ${campaignName}`);
            return { success: true, simulated: true };
        }

        try {
            const accountId = await this.getAccountId();
            
            // Find campaign by name
            const campaigns = await this.makeRequest('GET', `/adCampaigns?q=search&search=(account:(urn:li:sponsoredAccount:${accountId}),name:${campaignName})`);
            
            if (!campaigns.elements || campaigns.elements.length === 0) {
                throw new Error(`Campaign not found: ${campaignName}`);
            }

            const campaign = campaigns.elements[0];

            // Pause campaign
            await this.makeRequest('PATCH', `/adCampaigns/${campaign.id.split(':').pop()}`, {
                status: 'PAUSED'
            });

            console.log(`✅ LinkedIn campaign paused: ${campaignName}`);
            return { success: true };
        } catch (error) {
            console.error(`❌ Error pausing LinkedIn campaign:`, error.message);
            throw error;
        }
    }

    async makeRequest(method, endpoint, data = null) {
        const config = {
            method,
            url: `${this.baseURL}${endpoint}`,
            headers: {
                'Authorization': `Bearer ${this.accessToken}`,
                'Content-Type': 'application/json'
            }
        };

        if (data) {
            config.data = data;
        }

        const response = await axios(config);
        return response.data;
    }

    async getAccountId() {
        // In a real implementation, you'd get this from LinkedIn API or environment
        return process.env.LINKEDIN_ACCOUNT_ID || '123456789';
    }

    getIndustryCode(industry) {
        const industryCodes = {
            'Manufacturing': '4',
            'Agriculture': '1',
            'Maritime': '6',
            'Construction': '2',
            'Oil & Gas': '5',
            'Production': '4',
            'Plantation': '1',
            'Shipbuilding': '6',
            'Contracting': '2',
            'Petroleum': '5',
            'Estate Management': '1',
            'Marine Transportation': '6',
            'Heavy Equipment': '2',
            'Energy': '5',
            'Refining': '5',
            'Processing': '5',
            'Distribution': '5'
        };
        return industryCodes[industry] || '4'; // Default to Manufacturing
    }

    getJobSeniorityCode(jobTitle) {
        const seniorityCodes = {
            'Operations Manager': 'MANAGER',
            'Procurement Manager': 'MANAGER',
            'Facility Manager': 'MANAGER',
            'Plant Manager': 'MANAGER',
            'CEO': 'CXO',
            'Director': 'DIRECTOR',
            'Owner': 'OWNER',
            'Partner': 'OWNER'
        };
        return seniorityCodes[jobTitle] || 'MANAGER';
    }

    getCompanySizeCode(size) {
        const sizeCodes = {
            '11-50': 'B',
            '51-200': 'C',
            '201-500': 'D',
            '501-1000': 'E',
            '1001-5000': 'F',
            '5001-10000': 'G',
            '10001+': 'H'
        };
        return sizeCodes[size] || 'C';
    }

    async getCampaignPerformance(campaignName) {
        if (!this.accessToken) {
            return this.simulateCampaignPerformance(campaignName);
        }

        try {
            const accountId = await this.getAccountId();
            
            // Find campaign by name
            const campaigns = await this.makeRequest('GET', `/adCampaigns?q=search&search=(account:(urn:li:sponsoredAccount:${accountId}),name:${campaignName})`);
            
            if (!campaigns.elements || campaigns.elements.length === 0) {
                throw new Error(`Campaign not found: ${campaignName}`);
            }

            const campaign = campaigns.elements[0];
            const campaignId = campaign.id.split(':').pop();

            // Get performance data
            const performance = await this.makeRequest('GET', `/adAnalytics?q=campaign&campaigns=${campaignId}&timeGranularity=DAILY&dateRange=LAST_7_DAYS`);
            
            return performance.elements[0] || null;
        } catch (error) {
            console.error(`❌ Error getting LinkedIn campaign performance:`, error.message);
            return this.simulateCampaignPerformance(campaignName);
        }
    }

    simulateCampaignPerformance(campaignName) {
        // LinkedIn typically has higher CPC but better targeting
        const clicks = Math.floor(Math.random() * 50) + 5;
        const impressions = clicks * Math.floor(Math.random() * 15) + 10;
        const cost = clicks * (Math.random() * 4 + 3); // $3-7 CPC
        const conversions = Math.floor(clicks * (Math.random() * 0.04 + 0.02)); // 2-6% conversion rate

        return {
            campaignName: campaignName,
            clicks: clicks,
            impressions: impressions,
            ctr: (clicks / impressions * 100).toFixed(2),
            averageCpc: (cost / clicks).toFixed(2),
            cost: cost.toFixed(2),
            conversions: conversions,
            conversionRate: (conversions / clicks * 100).toFixed(2),
            simulated: true
        };
    }

    async createAudienceSegment(industry, jobTitles, companySizes) {
        if (!this.accessToken) {
            console.log(`🔄 Simulating audience segment creation for ${industry}`);
            return { success: true, simulated: true };
        }

        try {
            const accountId = await this.getAccountId();
            
            const audienceData = {
                account: `urn:li:sponsoredAccount:${accountId}`,
                name: `${industry} - ${jobTitles.join(', ')}`,
                included: [
                    {
                        targetingType: 'INDUSTRIES',
                        values: [this.getIndustryCode(industry)]
                    },
                    {
                        targetingType: 'JOB_SENIORITIES',
                        values: jobTitles.map(title => this.getJobSeniorityCode(title))
                    },
                    {
                        targetingType: 'COMPANY_SIZES',
                        values: companySizes.map(size => this.getCompanySizeCode(size))
                    }
                ],
                locations: [
                    {
                        targetingType: 'LOCATIONS',
                        values: ['102445768'] // Malaysia
                    }
                ]
            };

            const audience = await this.makeRequest('POST', '/adAudiences', audienceData);
            console.log(`✅ LinkedIn audience segment created: ${audienceData.name}`);
            
            return { success: true, audienceId: audience.id };
        } catch (error) {
            console.error(`❌ Error creating LinkedIn audience:`, error.message);
            throw error;
        }
    }
}

module.exports = LinkedInAdsService;
