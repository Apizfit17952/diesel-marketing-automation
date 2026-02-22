const axios = require('axios');

class FacebookService {
    constructor() {
        this.accessToken = process.env.FACEBOOK_ACCESS_TOKEN;
        this.pageId = process.env.FACEBOOK_PAGE_ID;
        this.baseURL = 'https://graph.facebook.com/v18.0';
        
        if (this.accessToken) {
            console.log('✅ Facebook service initialized');
        } else {
            console.warn('⚠️  Facebook access token not found - using simulation mode');
        }
    }

    async createPost(postData) {
        const { content, link, images, hashtags } = postData;
        
        if (!this.accessToken) {
            return this.simulatePost(postData);
        }

        try {
            let postUrl = `${this.baseURL}/${this.pageId}/feed`;
            let postPayload = {
                message: this.formatContent(content, hashtags),
                access_token: this.accessToken
            };

            // Add link if provided
            if (link) {
                postPayload.link = link;
            }

            // Add images if provided
            if (images && images.length > 0) {
                postUrl = `${this.baseURL}/${this.pageId}/photos`;
                postPayload.url = images[0]; // First image
                postPayload.caption = postPayload.message;
                delete postPayload.message;
            }

            const response = await axios.post(postUrl, postPayload);
            
            console.log('✅ Facebook post created successfully');
            return { 
                success: true, 
                postId: response.data.id || response.data.post_id,
                platform: 'facebook'
            };
        } catch (error) {
            console.error('❌ Error creating Facebook post:', error.response?.data || error.message);
            return { success: false, error: error.response?.data || error.message };
        }
    }

    async createVideoPost(videoData) {
        const { videoPath, caption, title } = videoData;
        
        if (!this.accessToken) {
            return this.simulateVideoPost(videoData);
        }

        try {
            const formData = new FormData();
            formData.append('source', videoPath);
            formData.append('caption', caption);
            formData.append('title', title);
            formData.append('description', caption);
            formData.append('access_token', this.accessToken);

            const response = await axios.post(
                `${this.baseURL}/${this.pageId}/videos`,
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data'
                    }
                }
            );

            console.log('✅ Facebook video post created successfully');
            return { 
                success: true, 
                videoId: response.data.id,
                platform: 'facebook'
            };
        } catch (error) {
            console.error('❌ Error creating Facebook video post:', error.response?.data || error.message);
            return { success: false, error: error.response?.data || error.message };
        }
    }

    async schedulePost(postData, scheduledTime) {
        if (!this.accessToken) {
            return this.simulateScheduledPost(postData, scheduledTime);
        }

        try {
            const { content, link, hashtags } = postData;
            const scheduledTimestamp = Math.floor(new Date(scheduledTime).getTime() / 1000);

            const postPayload = {
                message: this.formatContent(content, hashtags),
                scheduled_publish_time: scheduledTimestamp,
                published: false,
                access_token: this.accessToken
            };

            if (link) {
                postPayload.link = link;
            }

            const response = await axios.post(
                `${this.baseURL}/${this.pageId}/feed`,
                postPayload
            );

            console.log(`✅ Facebook post scheduled for ${scheduledTime}`);
            return { 
                success: true, 
                postId: response.data.id,
                scheduledTime: scheduledTime
            };
        } catch (error) {
            console.error('❌ Error scheduling Facebook post:', error.response?.data || error.message);
            return { success: false, error: error.response?.data || error.message };
        }
    }

    async getPostInsights(postId) {
        if (!this.accessToken) {
            return this.simulateInsights(postId);
        }

        try {
            const response = await axios.get(
                `${this.baseURL}/${postId}/insights`,
                {
                    params: {
                        metric: 'post_impressions,post_clicks,post_reactions_total,post_shares',
                        access_token: this.accessToken
                    }
                }
            );

            const data = response.data.data;
            
            return {
                impressions: data.find(d => d.name === 'post_impressions')?.values[0]?.value || 0,
                clicks: data.find(d => d.name === 'post_clicks')?.values[0]?.value || 0,
                reactions: data.find(d => d.name === 'post_reactions_total')?.values[0]?.value || 0,
                shares: data.find(d => d.name === 'post_shares')?.values[0]?.value || 0,
                platform: 'facebook'
            };
        } catch (error) {
            console.error('❌ Error getting Facebook insights:', error.message);
            return this.simulateInsights(postId);
        }
    }

    async getPageInsights() {
        if (!this.accessToken) {
            return this.simulatePageInsights();
        }

        try {
            const response = await axios.get(
                `${this.baseURL}/${this.pageId}/insights`,
                {
                    params: {
                        metric: 'page_fans,page_impressions,page_engaged_users',
                        period: 'day',
                        access_token: this.accessToken
                    }
                }
            );

            const data = response.data.data;
            
            return {
                page_likes: data.find(d => d.name === 'page_fans')?.values[0]?.value || 0,
                page_impressions: data.find(d => d.name === 'page_impressions')?.values[0]?.value || 0,
                engaged_users: data.find(d => d.name === 'page_engaged_users')?.values[0]?.value || 0
            };
        } catch (error) {
            console.error('❌ Error getting page insights:', error.message);
            return this.simulatePageInsights();
        }
    }

    async createAdCampaign(campaignData) {
        if (!this.accessToken) {
            return this.simulateAdCampaign(campaignData);
        }

        try {
            const { campaignName, budget, targetUrl, audience } = campaignData;

            // Create campaign
            const campaignResponse = await axios.post(
                `${this.baseURL}/act_${process.env.FACEBOOK_AD_ACCOUNT_ID}/campaigns`,
                {
                    name: campaignName,
                    objective: 'LINK_CLICKS',
                    status: 'PAUSED',
                    special_ad_categories: [],
                    budget_remaining: budget * 100, // Convert to cents
                    access_token: this.accessToken
                }
            );

            const campaignId = campaignResponse.data.id;

            // Create ad set
            const adSetResponse = await axios.post(
                `${this.baseURL}/act_${process.env.FACEBOOK_AD_ACCOUNT_ID}/adsets`,
                {
                    name: `${campaignName} - Ad Set`,
                    campaign_id: campaignId,
                    optimization_goal: 'LINK_CLICKS',
                    billing_event: 'LINK_CLICKS',
                    bid_amount: 100, // $1.00 per click
                    daily_budget: budget * 100,
                    targeting: {
                        age_min: 25,
                        age_max: 65,
                        genders: [1, 2], // Both men and women
                        interests: audience?.interests || [],
                        behaviors: audience?.behaviors || [],
                        geo_locations: [{ type: 'country', countries: ['MY'] }] // Malaysia
                    },
                    status: 'PAUSED',
                    access_token: this.accessToken
                }
            );

            // Create ad creative
            const creativeResponse = await axios.post(
                `${this.baseURL}/act_${process.env.FACEBOOK_AD_ACCOUNT_ID}/adcreatives`,
                {
                    name: `${campaignName} - Creative`,
                    object_story_spec: {
                        page_id: this.pageId,
                        link_data: {
                            message: audience?.message || 'Premium diesel fuel supply for your business',
                            link: targetUrl,
                            call_to_action: { type: 'LEARN_MORE' }
                        }
                    },
                    access_token: this.accessToken
                }
            );

            // Create ad
            const adResponse = await axios.post(
                `${this.baseURL}/act_${process.env.FACEBOOK_AD_ACCOUNT_ID}/ads`,
                {
                    name: `${campaignName} - Ad`,
                    adset_id: adSetResponse.data.id,
                    creative: {
                        creative_id: creativeResponse.data.id
                    },
                    status: 'PAUSED',
                    access_token: this.accessToken
                }
            );

            console.log(`✅ Facebook ad campaign created: ${campaignName}`);
            return { 
                success: true, 
                campaignId: campaignId,
                adId: adResponse.data.id
            };
        } catch (error) {
            console.error('❌ Error creating Facebook ad campaign:', error.response?.data || error.message);
            return { success: false, error: error.response?.data || error.message };
        }
    }

    formatContent(content, hashtags) {
        let formattedContent = content;
        
        if (hashtags && hashtags.length > 0) {
            formattedContent += '\n\n' + hashtags.map(tag => `#${tag}`).join(' ');
        }
        
        return formattedContent;
    }

    simulatePost(postData) {
        const { content, link, hashtags } = postData;
        
        console.log(`🔄 Simulating Facebook post:`);
        console.log(`   Content: ${content}`);
        console.log(`   Link: ${link || 'N/A'}`);
        console.log(`   Hashtags: ${hashtags ? hashtags.join(', ') : 'N/A'}`);
        
        return new Promise(resolve => {
            setTimeout(() => {
                resolve({
                    success: true,
                    postId: `fb_sim_${Date.now()}`,
                    platform: 'facebook',
                    simulated: true
                });
            }, 1200);
        });
    }

    simulateVideoPost(videoData) {
        console.log(`🔄 Simulating Facebook video post:`);
        console.log(`   Video: ${videoData.videoPath}`);
        console.log(`   Caption: ${videoData.caption}`);
        
        return new Promise(resolve => {
            setTimeout(() => {
                resolve({
                    success: true,
                    videoId: `fb_video_sim_${Date.now()}`,
                    platform: 'facebook',
                    simulated: true
                });
            }, 2000);
        });
    }

    simulateScheduledPost(postData, scheduledTime) {
        console.log(`🔄 Simulating scheduled Facebook post:`);
        console.log(`   Scheduled for: ${scheduledTime}`);
        console.log(`   Content: ${postData.content}`);
        
        return new Promise(resolve => {
            setTimeout(() => {
                resolve({
                    success: true,
                    postId: `fb_scheduled_${Date.now()}`,
                    scheduledTime: scheduledTime,
                    simulated: true
                });
            }, 1000);
        });
    }

    simulateInsights(postId) {
        return {
            impressions: Math.floor(Math.random() * 500) + 50,
            clicks: Math.floor(Math.random() * 50) + 5,
            reactions: Math.floor(Math.random() * 30) + 3,
            shares: Math.floor(Math.random() * 15) + 2,
            platform: 'facebook',
            simulated: true
        };
    }

    simulatePageInsights() {
        return {
            page_likes: Math.floor(Math.random() * 1000) + 100,
            page_impressions: Math.floor(Math.random() * 5000) + 500,
            engaged_users: Math.floor(Math.random() * 200) + 20,
            simulated: true
        };
    }

    simulateAdCampaign(campaignData) {
        console.log(`🔄 Simulating Facebook ad campaign:`);
        console.log(`   Campaign: ${campaignData.campaignName}`);
        console.log(`   Budget: $${campaignData.budget}`);
        console.log(`   Target: ${campaignData.targetUrl}`);
        
        return new Promise(resolve => {
            setTimeout(() => {
                resolve({
                    success: true,
                    campaignId: `fb_campaign_sim_${Date.now()}`,
                    adId: `fb_ad_sim_${Date.now()}`,
                    simulated: true
                });
            }, 1500);
        });
    }

    async createIndustrySpecificPosts(industry) {
        const posts = {
            factories: {
                content: '🏭 Manufacturing Plants! Need reliable diesel fuel supply? We provide premium diesel with on-time delivery to keep your production running smoothly. Competitive rates for bulk orders. #Manufacturing #IndustrialFuel #DieselSupply',
                hashtags: ['Manufacturing', 'IndustrialFuel', 'DieselSupply', 'Malaysia']
            },
            estates: {
                content: '🌱 Estate Managers! We provide specialized diesel fuel for agricultural operations. Rural delivery, flexible scheduling, competitive agricultural rates. Keep your equipment running! 🚜 #Agriculture #Estate #FarmSupply',
                hashtags: ['Agriculture', 'Estate', 'FarmSupply', 'DieselFuel']
            },
            shipyards: {
                content: '⚓ Marine Industry Professionals! We supply premium marine diesel to shipyards and ports. Reliable delivery, competitive maritime rates. Quality fuel for marine operations. #Marine #Shipyard #Maritime',
                hashtags: ['Marine', 'Shipyard', 'Maritime', 'DieselSupply']
            },
            contractors: {
                content: '🏗️ Construction Site Managers! Need reliable diesel fuel for your equipment? We provide on-site delivery to construction sites. Flexible scheduling, competitive rates. Keep your projects moving! 🚛 #Construction #Contractor #Building',
                hashtags: ['Construction', 'Contractor', 'Building', 'DieselFuel']
            }
        };

        const postData = posts[industry] || posts.factories;
        
        return this.createPost({
            ...postData,
            link: 'http://localhost:3000/diesel-supply?source=facebook&industry=' + industry
        });
    }

    async testConnection() {
        if (!this.accessToken) {
            return { success: false, error: 'Access token not configured' };
        }

        try {
            const response = await axios.get(
                `${this.baseURL}/me`,
                {
                    params: { access_token: this.accessToken }
                }
            );

            return { 
                success: true, 
                user_id: response.data.id,
                name: response.data.name
            };
        } catch (error) {
            console.error('❌ Facebook connection test failed:', error.message);
            return { success: false, error: error.message };
        }
    }
}

module.exports = FacebookService;
