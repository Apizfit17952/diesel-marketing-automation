const GoogleAdsService = require('../services/GoogleAdsService');
const LinkedInAdsService = require('../services/LinkedInAdsService');
const EmailCampaignService = require('../services/EmailCampaignService');
const WhatsAppService = require('../services/WhatsAppService');
const SocialMediaService = require('../services/SocialMediaService');
const LeadDiscoveryService = require('../services/LeadDiscoveryService');

class MarketingAgent {
    constructor() {
        this.googleAds = new GoogleAdsService();
        this.linkedinAds = new LinkedInAdsService();
        this.emailCampaign = new EmailCampaignService();
        this.whatsapp = new WhatsAppService();
        this.socialMedia = new SocialMediaService();
        this.leadDiscovery = new LeadDiscoveryService();
        
        // Industry targeting configurations
        this.industryTargets = {
            factories: {
                keywords: ['industrial diesel', 'factory fuel supply', 'manufacturing diesel'],
                industries: ['Manufacturing', 'Production', 'Industrial']
            },
            estates: {
                keywords: ['agricultural diesel', 'estate fuel', 'plantation diesel'],
                industries: ['Agriculture', 'Plantation', 'Estate Management']
            },
            shipyards: {
                keywords: ['marine diesel', 'shipyard fuel', 'marine fuel supply'],
                industries: ['Maritime', 'Shipbuilding', 'Marine Transportation']
            },
            contractors: {
                keywords: ['construction diesel', 'contractor fuel', 'heavy equipment diesel'],
                industries: ['Construction', 'Contracting', 'Heavy Equipment']
            },
            upstream: {
                keywords: ['oil gas diesel', 'upstream fuel', 'petroleum diesel'],
                industries: ['Oil & Gas', 'Petroleum', 'Energy']
            },
            downstream: {
                keywords: ['refinery diesel', 'downstream fuel', 'processing diesel'],
                industries: ['Refining', 'Processing', 'Distribution']
            }
        };
    }

    async runDailyPromotion() {
        console.log('🚀 Starting daily promotion campaign...');
        
        try {
            // 1. Discover new leads
            const newLeads = await this.leadDiscovery.discoverLeads();
            console.log(`📋 Discovered ${newLeads.length} new leads`);
            
            // 2. Run multi-channel campaigns
            await this.runGoogleAdsCampaign();
            await this.runLinkedInAdsCampaign();
            await this.runEmailCampaign(newLeads);
            await this.runWhatsAppCampaign(newLeads);
            await this.runSocialMediaCampaign();
            
            console.log('✅ Daily promotion completed successfully');
            return true;
        } catch (error) {
            console.error('❌ Error in daily promotion:', error);
            return false;
        }
    }

    async runGoogleAdsCampaign() {
        console.log('📢 Running Google Ads campaign...');
        
        for (const [target, config] of Object.entries(this.industryTargets)) {
            try {
                const campaignData = {
                    campaignName: `Diesel Supply - ${target}`,
                    keywords: config.keywords,
                    industries: config.industries,
                    budget: 50, // $50 per industry
                    targetUrl: `${process.env.TRACKING_DOMAIN || 'http://localhost:3000'}/diesel-supply?source=google_ads&industry=${target}`
                };
                
                await this.googleAds.createCampaign(campaignData);
                console.log(`✅ Google Ads campaign created for ${target}`);
            } catch (error) {
                console.error(`❌ Error creating Google Ads for ${target}:`, error.message);
            }
        }
    }

    async runLinkedInAdsCampaign() {
        console.log('💼 Running LinkedIn Ads campaign...');
        
        for (const [target, config] of Object.entries(this.industryTargets)) {
            try {
                const campaignData = {
                    campaignName: `Diesel Supply - ${target}`,
                    industries: config.industries,
                    budget: 75, // $75 per industry (LinkedIn typically higher)
                    targetUrl: `${process.env.TRACKING_DOMAIN || 'http://localhost:3000'}/diesel-supply?source=linkedin_ads&industry=${target}`,
                    audience: {
                        jobTitles: ['Operations Manager', 'Procurement Manager', 'Facility Manager', 'Plant Manager'],
                        companySize: ['11-50', '51-200', '201-500', '501-1000', '1001-5000']
                    }
                };
                
                await this.linkedinAds.createCampaign(campaignData);
                console.log(`✅ LinkedIn Ads campaign created for ${target}`);
            } catch (error) {
                console.error(`❌ Error creating LinkedIn Ads for ${target}:`, error.message);
            }
        }
    }

    async runEmailCampaign(leads) {
        console.log('📧 Running email campaign...');
        
        if (leads.length === 0) {
            console.log('📧 No new leads for email campaign');
            return;
        }
        
        try {
            const emailData = {
                leads: leads.filter(lead => lead.email),
                subject: 'Premium Diesel Fuel Supply for Your Business',
                template: 'diesel_supply_offer',
                trackingUrl: `${process.env.TRACKING_DOMAIN || 'http://localhost:3000'}/diesel-supply?source=email`
            };
            
            await this.emailCampaign.sendCampaign(emailData);
            console.log(`✅ Email campaign sent to ${emailData.leads.length} leads`);
        } catch (error) {
            console.error('❌ Error in email campaign:', error.message);
        }
    }

    async runWhatsAppCampaign(leads) {
        console.log('📱 Running WhatsApp campaign...');
        
        if (leads.length === 0) {
            console.log('📱 No new leads for WhatsApp campaign');
            return;
        }
        
        try {
            const whatsappData = {
                leads: leads.filter(lead => lead.phone),
                message: '🚛 Premium diesel fuel supply available for your business. Get competitive rates and reliable delivery. Click here: ' + 
                        `${process.env.TRACKING_DOMAIN || 'http://localhost:3000'}/diesel-supply?source=whatsapp`
            };
            
            await this.whatsapp.sendBulkMessages(whatsappData);
            console.log(`✅ WhatsApp campaign sent to ${whatsappData.leads.length} leads`);
        } catch (error) {
            console.error('❌ Error in WhatsApp campaign:', error.message);
        }
    }

    async runSocialMediaCampaign() {
        console.log('📱 Running social media campaign...');
        
        const posts = [
            {
                platform: 'linkedin',
                content: '🚛 Reliable diesel fuel supply for industrial operations. Serving factories, estates, shipyards, and contractors across Malaysia. Competitive rates + on-time delivery guaranteed. #DieselSupply #IndustrialFuel #MalaysiaBusiness',
                link: `${process.env.TRACKING_DOMAIN || 'http://localhost:3000'}/diesel-supply?source=linkedin_post`
            },
            {
                platform: 'facebook',
                content: 'Need reliable diesel fuel for your business? We supply premium diesel to factories, construction sites, and industrial operations. Fast delivery, competitive pricing. Contact us today! 🚛⛽',
                link: `${process.env.TRACKING_DOMAIN || 'http://localhost:3000'}/diesel-supply?source=facebook_post`
            }
        ];
        
        for (const post of posts) {
            try {
                await this.socialMedia.createPost(post);
                console.log(`✅ Social media post created for ${post.platform}`);
            } catch (error) {
                console.error(`❌ Error creating ${post.platform} post:`, error.message);
            }
        }
    }
}

module.exports = MarketingAgent;
