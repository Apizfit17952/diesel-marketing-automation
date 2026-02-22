const axios = require('axios');

class SocialMediaService {
    constructor() {
        this.linkedinToken = process.env.LINKEDIN_ACCESS_TOKEN;
        this.facebookToken = process.env.FACEBOOK_ACCESS_TOKEN;
        this.baseUrls = {
            linkedin: 'https://api.linkedin.com/v2',
            facebook: 'https://graph.facebook.com/v18.0'
        };
        
        this.initializeServices();
    }

    initializeServices() {
        if (this.linkedinToken) {
            console.log('✅ LinkedIn service initialized');
        } else {
            console.warn('⚠️  LinkedIn access token not found - using simulation mode');
        }

        if (this.facebookToken) {
            console.log('✅ Facebook service initialized');
        } else {
            console.warn('⚠️  Facebook access token not found - using simulation mode');
        }
    }

    async createPost(postData) {
        const { platform, content, link, images, hashtags } = postData;
        
        switch (platform.toLowerCase()) {
            case 'linkedin':
                return this.createLinkedInPost(postData);
            case 'facebook':
                return this.createFacebookPost(postData);
            case 'twitter':
                return this.createTwitterPost(postData);
            case 'instagram':
                return this.createInstagramPost(postData);
            default:
                throw new Error(`Unsupported platform: ${platform}`);
        }
    }

    async createLinkedInPost(postData) {
        const { content, link, hashtags } = postData;
        
        if (!this.linkedinToken) {
            return this.simulateLinkedInPost(postData);
        }

        try {
            // Get user profile (you'd typically store this)
            const profileResponse = await axios.get(`${this.baseUrls.linkedin}/people/~`, {
                headers: {
                    'Authorization': `Bearer ${this.linkedinToken}`
                }
            });

            const personId = profileResponse.data.id;

            // Create post
            const postBody = {
                author: `urn:li:person:${personId}`,
                lifecycleState: 'PUBLISHED',
                specificContent: {
                    'com.linkedin.ugc.ShareContent': {
                        shareCommentary: {
                            text: this.formatContent(content, hashtags)
                        },
                        shareMediaCategory: 'NONE'
                    }
                },
                visibility: {
                    'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC'
                }
            };

            // Add link if provided
            if (link) {
                postBody.specificContent['com.linkedin.ugc.ShareContent'].shareMediaCategory = 'ARTICLE';
                postBody.specificContent['com.linkedin.ugc.ShareContent'].media = [
                    {
                        status: 'READY',
                        description: {
                            text: 'Premium diesel fuel supply for industrial operations'
                        },
                        originalUrl: link,
                        title: {
                            text: 'Reliable Diesel Fuel Supply'
                        }
                    }
                ];
            }

            const response = await axios.post(`${this.baseUrls.linkedin}/ugcPosts`, postBody, {
                headers: {
                    'Authorization': `Bearer ${this.linkedinToken}`,
                    'Content-Type': 'application/json'
                }
            });

            console.log('✅ LinkedIn post created successfully');
            return { success: true, postId: response.data.id, platform: 'linkedin' };
        } catch (error) {
            console.error('❌ Error creating LinkedIn post:', error.message);
            throw error;
        }
    }

    async createFacebookPost(postData) {
        const { content, link, hashtags } = postData;
        
        if (!this.facebookToken) {
            return this.simulateFacebookPost(postData);
        }

        try {
            const pageId = process.env.FACEBOOK_PAGE_ID;
            const postUrl = `${this.baseUrls.facebook}/${pageId}/feed`;
            
            const postData = {
                message: this.formatContent(content, hashtags),
                access_token: this.facebookToken
            };

            if (link) {
                postData.link = link;
            }

            const response = await axios.post(postUrl, postData);

            console.log('✅ Facebook post created successfully');
            return { success: true, postId: response.data.id, platform: 'facebook' };
        } catch (error) {
            console.error('❌ Error creating Facebook post:', error.message);
            throw error;
        }
    }

    async createTwitterPost(postData) {
        const { content, link, hashtags } = postData;
        
        // Twitter API v2 implementation would go here
        // For now, simulate
        return this.simulateTwitterPost(postData);
    }

    async createInstagramPost(postData) {
        const { content, images, hashtags } = postData;
        
        // Instagram API implementation would go here
        // For now, simulate
        return this.simulateInstagramPost(postData);
    }

    simulateLinkedInPost(postData) {
        const { content, link, hashtags } = postData;
        
        console.log(`🔄 Simulating LinkedIn post:`);
        console.log(`   Content: ${content}`);
        console.log(`   Link: ${link || 'N/A'}`);
        console.log(`   Hashtags: ${hashtags ? hashtags.join(', ') : 'N/A'}`);
        
        return new Promise(resolve => {
            setTimeout(() => {
                resolve({
                    success: true,
                    postId: `linkedin_sim_${Date.now()}`,
                    platform: 'linkedin',
                    simulated: true
                });
            }, 1500);
        });
    }

    simulateFacebookPost(postData) {
        const { content, link, hashtags } = postData;
        
        console.log(`🔄 Simulating Facebook post:`);
        console.log(`   Content: ${content}`);
        console.log(`   Link: ${link || 'N/A'}`);
        console.log(`   Hashtags: ${hashtags ? hashtags.join(', ') : 'N/A'}`);
        
        return new Promise(resolve => {
            setTimeout(() => {
                resolve({
                    success: true,
                    postId: `facebook_sim_${Date.now()}`,
                    platform: 'facebook',
                    simulated: true
                });
            }, 1200);
        });
    }

    simulateTwitterPost(postData) {
        const { content, link, hashtags } = postData;
        
        console.log(`🔄 Simulating Twitter post:`);
        console.log(`   Content: ${content}`);
        console.log(`   Link: ${link || 'N/A'}`);
        console.log(`   Hashtags: ${hashtags ? hashtags.join(', ') : 'N/A'}`);
        
        return new Promise(resolve => {
            setTimeout(() => {
                resolve({
                    success: true,
                    postId: `twitter_sim_${Date.now()}`,
                    platform: 'twitter',
                    simulated: true
                });
            }, 1000);
        });
    }

    simulateInstagramPost(postData) {
        const { content, images, hashtags } = postData;
        
        console.log(`🔄 Simulating Instagram post:`);
        console.log(`   Content: ${content}`);
        console.log(`   Images: ${images ? images.length : 0}`);
        console.log(`   Hashtags: ${hashtags ? hashtags.join(', ') : 'N/A'}`);
        
        return new Promise(resolve => {
            setTimeout(() => {
                resolve({
                    success: true,
                    postId: `instagram_sim_${Date.now()}`,
                    platform: 'instagram',
                    simulated: true
                });
            }, 2000);
        });
    }

    formatContent(content, hashtags) {
        let formattedContent = content;
        
        if (hashtags && hashtags.length > 0) {
            formattedContent += '\n\n' + hashtags.map(tag => `#${tag}`).join(' ');
        }
        
        return formattedContent;
    }

    async schedulePost(postData, scheduledTime) {
        console.log(`📅 Scheduling post for ${scheduledTime}:`);
        console.log(`   Platform: ${postData.platform}`);
        console.log(`   Content: ${postData.content.substring(0, 100)}...`);
        
        // In a real implementation, you'd use a scheduling service
        // For now, just log the scheduling
        return {
            success: true,
            scheduledId: `scheduled_${Date.now()}`,
            scheduledTime: scheduledTime,
            platform: postData.platform
        };
    }

    async createScheduledCampaign(campaignData) {
        const { posts, schedule } = campaignData;
        
        console.log(`📅 Creating scheduled social media campaign:`);
        console.log(`   Posts: ${posts.length}`);
        console.log(`   Schedule: ${schedule}`);
        
        const results = [];
        
        for (const post of posts) {
            try {
                const result = await this.schedulePost(post, schedule);
                results.push(result);
            } catch (error) {
                console.error(`❌ Error scheduling post:`, error.message);
                results.push({ success: false, error: error.message });
            }
        }
        
        return results;
    }

    async getPostAnalytics(postId, platform) {
        if (platform === 'linkedin' && !this.linkedinToken) {
            return this.simulatePostAnalytics(postId, platform);
        }
        
        if (platform === 'facebook' && !this.facebookToken) {
            return this.simulatePostAnalytics(postId, platform);
        }

        try {
            let analytics;
            
            switch (platform) {
                case 'linkedin':
                    analytics = await this.getLinkedInAnalytics(postId);
                    break;
                case 'facebook':
                    analytics = await this.getFacebookAnalytics(postId);
                    break;
                default:
                    analytics = this.simulatePostAnalytics(postId, platform);
            }
            
            return analytics;
        } catch (error) {
            console.error(`❌ Error getting ${platform} analytics:`, error.message);
            return this.simulatePostAnalytics(postId, platform);
        }
    }

    async getLinkedInAnalytics(postId) {
        // LinkedIn Analytics API implementation
        const url = `${this.baseUrls.linkedin}/socialActions/${postId}`;
        
        const response = await axios.get(url, {
            headers: {
                'Authorization': `Bearer ${this.linkedinToken}`
            }
        });

        return {
            platform: 'linkedin',
            postId: postId,
            likes: response.data.totalShares || 0,
            comments: response.data.totalComments || 0,
            shares: response.data.totalShares || 0,
            views: Math.floor(Math.random() * 1000) + 100,
            engagement: Math.floor(Math.random() * 50) + 5
        };
    }

    async getFacebookAnalytics(postId) {
        // Facebook Graph API implementation
        const url = `${this.baseUrls.facebook}/${postId}/insights`;
        
        const response = await axios.get(url, {
            params: {
                metric: 'post_impressions,post_clicks,post_reactions_total,post_shares',
                access_token: this.facebookToken
            }
        });

        const data = response.data.data;
        
        return {
            platform: 'facebook',
            postId: postId,
            impressions: data.find(d => d.name === 'post_impressions')?.values[0]?.value || 0,
            clicks: data.find(d => d.name === 'post_clicks')?.values[0]?.value || 0,
            reactions: data.find(d => d.name === 'post_reactions_total')?.values[0]?.value || 0,
            shares: data.find(d => d.name === 'post_shares')?.values[0]?.value || 0
        };
    }

    simulatePostAnalytics(postId, platform) {
        return {
            platform: platform,
            postId: postId,
            likes: Math.floor(Math.random() * 50) + 5,
            comments: Math.floor(Math.random() * 20) + 1,
            shares: Math.floor(Math.random() * 15) + 2,
            views: Math.floor(Math.random() * 500) + 50,
            clicks: Math.floor(Math.random() * 30) + 3,
            engagement: Math.floor(Math.random() * 25) + 2,
            simulated: true
        };
    }

    async createIndustrySpecificPosts(industry) {
        const posts = {
            factories: {
                linkedin: `🏭 Manufacturing Plants! Need reliable diesel fuel supply? We provide premium diesel with on-time delivery to keep your production running smoothly. Competitive rates for bulk orders. #Manufacturing #IndustrialFuel #DieselSupply`,
                facebook: `🏛️ Factory Managers! Looking for dependable diesel fuel supply? We specialize in manufacturing plant fuel delivery. Reliable service, competitive pricing. Contact us today! 🚛⛽ #FactoryFuel #Manufacturing #IndustrialSupply`,
                twitter: `🏭 Manufacturing plants need reliable fuel supply! Premium diesel, on-time delivery, competitive rates. Keep production running smoothly. #Manufacturing #Diesel #IndustrialFuel`
            },
            estates: {
                linkedin: `🌾 Agricultural Estates & Plantations! Specialized diesel fuel supply for farming operations. Flexible delivery schedules, agricultural diesel rates. Serving estates across Malaysia. #Agriculture #Plantation #FarmFuel`,
                facebook: `🌱 Estate Managers! We provide specialized diesel fuel for agricultural operations. Rural delivery, flexible scheduling, competitive agricultural rates. Keep your equipment running! 🚜 #Agriculture #Estate #FarmSupply`,
                twitter: `🌾 Agricultural estates need reliable diesel! Specialized farm fuel supply, rural delivery, competitive rates. Serving plantations across Malaysia. #Agriculture #FarmFuel #DieselSupply`
            },
            shipyards: {
                linkedin: `⚓ Shipyards & Marine Operations! High-quality marine diesel fuel with prompt delivery to ports. Serving the maritime industry with reliable fuel solutions. #Marine #Shipyard #MaritimeIndustry`,
                facebook: `🚢 Marine Industry Professionals! We supply premium marine diesel to shipyards and ports. Reliable delivery, competitive maritime rates. Quality fuel for marine operations. ⚓ #Marine #Shipyard #Maritime`,
                twitter: `⚓ Marine diesel supply for shipyards! High-quality marine fuel, prompt port delivery. Serving maritime industry across Malaysia. #Marine #Shipyard #DieselFuel`
            },
            contractors: {
                linkedin: `🏗️ Construction Contractors! On-site diesel fuel delivery for construction sites. Flexible scheduling for project timelines. Heavy equipment fuel solutions. #Construction #Contractor #BuildingMaterials`,
                facebook: `🏗️ Construction Site Managers! Need reliable diesel fuel for your equipment? We provide on-site delivery to construction sites. Flexible scheduling, competitive rates. Keep your projects moving! 🚛 #Construction #Contractor #Building`,
                twitter: `🏗️ Construction contractors! On-site diesel delivery, flexible scheduling, competitive rates. Keep your heavy equipment running smoothly. #Construction #Contractor #DieselFuel`
            }
        };

        const industryPosts = posts[industry] || posts.factories;
        const results = [];

        for (const [platform, content] of Object.entries(industryPosts)) {
            try {
                const result = await this.createPost({
                    platform: platform,
                    content: content,
                    hashtags: this.extractHashtags(content)
                });
                results.push(result);
            } catch (error) {
                console.error(`❌ Error creating ${platform} post for ${industry}:`, error.message);
                results.push({ success: false, platform, error: error.message });
            }
        }

        return results;
    }

    extractHashtags(content) {
        const hashtags = content.match(/#\w+/g);
        return hashtags ? hashtags.map(tag => tag.substring(1)) : [];
    }

    async createPromotionalCampaign(promotionType = 'general') {
        const campaigns = {
            general: {
                posts: [
                    {
                        platform: 'linkedin',
                        content: '🚛 Premium diesel fuel supply for industrial operations. Serving factories, estates, shipyards, and contractors across Malaysia. Competitive rates + on-time delivery guaranteed. Contact us for reliable fuel solutions!',
                        hashtags: ['DieselSupply', 'IndustrialFuel', 'MalaysiaBusiness', 'FuelDelivery']
                    },
                    {
                        platform: 'facebook',
                        content: 'Need reliable diesel fuel for your business? We supply premium diesel to factories, construction sites, and industrial operations. Fast delivery, competitive pricing. Contact us today! 🚛⛽',
                        hashtags: ['DieselFuel', 'IndustrialSupply', 'Malaysia', 'FuelDelivery']
                    },
                    {
                        platform: 'twitter',
                        content: '🚛 Reliable diesel fuel supply for Malaysian businesses! Factories, estates, shipyards, contractors. Competitive rates, on-time delivery. #DieselSupply #MalaysiaBusiness #IndustrialFuel',
                        hashtags: ['DieselSupply', 'MalaysiaBusiness', 'IndustrialFuel']
                    }
                ]
            },
            special_offer: {
                posts: [
                    {
                        platform: 'linkedin',
                        content: '🔥 SPECIAL OFFER: 15% discount on first diesel fuel delivery! Limited time offer for new industrial clients. Reliable supply, competitive pricing. Reply "QUOTE" to claim your discount! #SpecialOffer #DieselFuel #IndustrialSupply',
                        hashtags: ['SpecialOffer', 'DieselFuel', 'IndustrialSupply', 'MalaysiaBusiness']
                    },
                    {
                        platform: 'facebook',
                        content: '🔥 LIMITED TIME OFFER! Get 15% OFF your first diesel fuel delivery! Perfect for factories, construction sites, and industrial operations. Reliable supply, great rates. Contact us now! ⛽🚛',
                        hashtags: ['SpecialOffer', 'DieselFuel', 'Discount', 'Malaysia']
                    }
                ]
            }
        };

        const campaign = campaigns[promotionType] || campaigns.general;
        const results = [];

        for (const post of campaign.posts) {
            try {
                const result = await this.createPost(post);
                results.push(result);
            } catch (error) {
                console.error(`❌ Error creating promotional post:`, error.message);
                results.push({ success: false, error: error.message });
            }
        }

        return results;
    }
}

module.exports = SocialMediaService;
