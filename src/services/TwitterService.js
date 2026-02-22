const axios = require('axios');

class TwitterService {
    constructor() {
        this.bearerToken = process.env.TWITTER_BEARER_TOKEN;
        this.baseURL = 'https://api.twitter.com/2';
        
        if (this.bearerToken) {
            console.log('✅ Twitter service initialized');
        } else {
            console.warn('⚠️  Twitter bearer token not found - using simulation mode');
        }
    }

    async createPost(postData) {
        const { content, images, hashtags } = postData;
        
        if (!this.bearerToken) {
            return this.simulatePost(postData);
        }

        try {
            const tweetText = this.formatContent(content, hashtags);
            
            // Check if tweet exceeds character limit
            if (tweetText.length > 280) {
                return { success: false, error: 'Tweet exceeds 280 character limit' };
            }

            const response = await axios.post(
                `${this.baseURL}/tweets`,
                { text: tweetText },
                {
                    headers: {
                        'Authorization': `Bearer ${this.bearerToken}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            console.log('✅ Twitter post created successfully');
            return { 
                success: true, 
                tweetId: response.data.data.id,
                text: response.data.data.text,
                platform: 'twitter'
            };
        } catch (error) {
            console.error('❌ Error creating Twitter post:', error.response?.data || error.message);
            return { success: false, error: error.response?.data || error.message };
        }
    }

    async createPostWithMedia(postData) {
        const { content, images, hashtags } = postData;
        
        if (!this.bearerToken) {
            return this.simulatePostWithMedia(postData);
        }

        try {
            // First upload media
            let mediaIds = [];
            
            if (images && images.length > 0) {
                for (const imagePath of images) {
                    const mediaResponse = await this.uploadMedia(imagePath);
                    if (mediaResponse.success) {
                        mediaIds.push(mediaResponse.mediaId);
                    }
                }
            }

            // Create tweet with media
            const tweetText = this.formatContent(content, hashtags);
            
            const response = await axios.post(
                `${this.baseURL}/tweets`,
                { 
                    text: tweetText,
                    media: { media_ids: mediaIds }
                },
                {
                    headers: {
                        'Authorization': `Bearer ${this.bearerToken}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            console.log('✅ Twitter post with media created successfully');
            return { 
                success: true, 
                tweetId: response.data.data.id,
                text: response.data.data.text,
                mediaIds: mediaIds,
                platform: 'twitter'
            };
        } catch (error) {
            console.error('❌ Error creating Twitter post with media:', error.response?.data || error.message);
            return { success: false, error: error.response?.data || error.message };
        }
    }

    async uploadMedia(imagePath) {
        if (!this.bearerToken) {
            return this.simulateMediaUpload(imagePath);
        }

        try {
            const FormData = require('form-data');
            const fs = require('fs');
            
            const formData = new FormData();
            formData.append('media', fs.createReadStream(imagePath));

            const response = await axios.post(
                'https://upload.twitter.com/1.1/media/upload.json',
                formData,
                {
                    headers: {
                        'Authorization': `Bearer ${this.bearerToken}`,
                        ...formData.getHeaders()
                    }
                }
            );

            return { 
                success: true, 
                mediaId: response.data.media_id_string 
            };
        } catch (error) {
            console.error('❌ Error uploading media:', error.response?.data || error.message);
            return { success: false, error: error.response?.data || error.message };
        }
    }

    async schedulePost(postData, scheduledTime) {
        // Twitter doesn't have native scheduling in free tier
        // We'll store it locally and post when scheduled
        if (!this.bearerToken) {
            return this.simulateScheduledPost(postData, scheduledTime);
        }

        try {
            const fs = require('fs');
            const path = require('path');
            
            const scheduledPostsPath = path.join(__dirname, '../../data/scheduled_tweets.json');
            let scheduledPosts = [];
            
            if (fs.existsSync(scheduledPostsPath)) {
                const data = fs.readFileSync(scheduledPostsPath, 'utf8');
                scheduledPosts = JSON.parse(data);
            }
            
            scheduledPosts.push({
                ...postData,
                scheduledTime: scheduledTime,
                id: Date.now()
            });
            
            fs.writeFileSync(scheduledPostsPath, JSON.stringify(scheduledPosts, null, 2));
            
            console.log(`✅ Twitter post scheduled for ${scheduledTime}`);
            return { 
                success: true, 
                scheduledId: Date.now(),
                scheduledTime: scheduledTime
            };
        } catch (error) {
            console.error('❌ Error scheduling Twitter post:', error.message);
            return { success: false, error: error.message };
        }
    }

    async getTweetMetrics(tweetId) {
        if (!this.bearerToken) {
            return this.simulateMetrics(tweetId);
        }

        try {
            const response = await axios.get(
                `${this.baseURL}/tweets/${tweetId}`,
                {
                    params: {
                        'tweet.fields': 'public_metrics,created_at',
                        'expansions': 'author_id'
                    },
                    headers: {
                        'Authorization': `Bearer ${this.bearerToken}`
                    }
                }
            );

            const tweet = response.data.data;
            const metrics = tweet.public_metrics;
            
            return {
                tweet_id: tweetId,
                impressions: metrics.impression_count,
                likes: metrics.like_count,
                retweets: metrics.retweet_count,
                replies: metrics.reply_count,
                quotes: metrics.quote_count,
                created_at: tweet.created_at,
                platform: 'twitter'
            };
        } catch (error) {
            console.error('❌ Error getting tweet metrics:', error.response?.data || error.message);
            return this.simulateMetrics(tweetId);
        }
    }

    async getUserMetrics(username) {
        if (!this.bearerToken) {
            return this.simulateUserMetrics(username);
        }

        try {
            const response = await axios.get(
                `${this.baseURL}/users/by/username/${username}`,
                {
                    params: {
                        'user.fields': 'public_metrics,created_at,description'
                    },
                    headers: {
                        'Authorization': `Bearer ${this.bearerToken}`
                    }
                }
            );

            const user = response.data.data;
            const metrics = user.public_metrics;
            
            return {
                username: username,
                followers_count: metrics.followers_count,
                following_count: metrics.following_count,
                tweet_count: metrics.tweet_count,
                listed_count: metrics.listed_count,
                created_at: user.created_at,
                description: user.description,
                platform: 'twitter'
            };
        } catch (error) {
            console.error('❌ Error getting user metrics:', error.response?.data || error.message);
            return this.simulateUserMetrics(username);
        }
    }

    async searchTweets(query, maxResults = 10) {
        if (!this.bearerToken) {
            return this.simulateSearch(query, maxResults);
        }

        try {
            const response = await axios.get(
                `${this.baseURL}/tweets/search/recent`,
                {
                    params: {
                        query: query,
                        max_results: maxResults,
                        'tweet.fields': 'public_metrics,created_at,author_id'
                    },
                    headers: {
                        'Authorization': `Bearer ${this.bearerToken}`
                    }
                }
            );

            return {
                query: query,
                tweets: response.data.data,
                meta: response.data.meta,
                platform: 'twitter'
            };
        } catch (error) {
            console.error('❌ Error searching tweets:', error.response?.data || error.message);
            return this.simulateSearch(query, maxResults);
        }
    }

    async createAdCampaign(campaignData) {
        // Twitter Ads API requires separate access and billing
        // For now, simulate the campaign creation
        return this.simulateAdCampaign(campaignData);
    }

    formatContent(content, hashtags) {
        let formattedContent = content;
        
        if (hashtags && hashtags.length > 0) {
            formattedContent += '\n\n' + hashtags.map(tag => `#${tag}`).join(' ');
        }
        
        return formattedContent;
    }

    simulatePost(postData) {
        const { content, hashtags } = postData;
        
        console.log(`🔄 Simulating Twitter post:`);
        console.log(`   Content: ${content}`);
        console.log(`   Hashtags: ${hashtags ? hashtags.join(', ') : 'N/A'}`);
        
        return new Promise(resolve => {
            setTimeout(() => {
                resolve({
                    success: true,
                    tweetId: `tw_sim_${Date.now()}`,
                    text: this.formatContent(content, hashtags),
                    platform: 'twitter',
                    simulated: true
                });
            }, 1000);
        });
    }

    simulatePostWithMedia(postData) {
        const { content, images, hashtags } = postData;
        
        console.log(`🔄 Simulating Twitter post with media:`);
        console.log(`   Content: ${content}`);
        console.log(`   Images: ${images ? images.length : 0}`);
        console.log(`   Hashtags: ${hashtags ? hashtags.join(', ') : 'N/A'}`);
        
        return new Promise(resolve => {
            setTimeout(() => {
                resolve({
                    success: true,
                    tweetId: `tw_media_sim_${Date.now()}`,
                    text: this.formatContent(content, hashtags),
                    mediaIds: images ? images.map((_, i) => `media_${i}_${Date.now()}`) : [],
                    platform: 'twitter',
                    simulated: true
                });
            }, 1500);
        });
    }

    simulateScheduledPost(postData, scheduledTime) {
        console.log(`🔄 Simulating scheduled Twitter post:`);
        console.log(`   Scheduled for: ${scheduledTime}`);
        console.log(`   Content: ${postData.content}`);
        
        return new Promise(resolve => {
            setTimeout(() => {
                resolve({
                    success: true,
                    scheduledId: Date.now(),
                    scheduledTime: scheduledTime,
                    simulated: true
                });
            }, 800);
        });
    }

    simulateMetrics(tweetId) {
        return {
            tweet_id: tweetId,
            impressions: Math.floor(Math.random() * 1000) + 100,
            likes: Math.floor(Math.random() * 50) + 5,
            retweets: Math.floor(Math.random() * 20) + 2,
            replies: Math.floor(Math.random() * 15) + 1,
            quotes: Math.floor(Math.random() * 10) + 1,
            platform: 'twitter',
            simulated: true
        };
    }

    simulateUserMetrics(username) {
        return {
            username: username,
            followers_count: Math.floor(Math.random() * 5000) + 500,
            following_count: Math.floor(Math.random() * 1000) + 100,
            tweet_count: Math.floor(Math.random() * 10000) + 1000,
            listed_count: Math.floor(Math.random() * 50) + 5,
            simulated: true
        };
    }

    simulateSearch(query, maxResults) {
        const tweets = [];
        for (let i = 0; i < maxResults; i++) {
            tweets.push({
                id: `search_${i}_${Date.now()}`,
                text: `Sample tweet about ${query} #${query}`,
                created_at: new Date().toISOString()
            });
        }

        return {
            query: query,
            tweets: tweets,
            meta: { result_count: maxResults },
            simulated: true
        };
    }

    simulateMediaUpload(imagePath) {
        console.log(`🔄 Simulating media upload: ${imagePath}`);
        
        return new Promise(resolve => {
            setTimeout(() => {
                resolve({
                    success: true,
                    mediaId: `media_${Date.now()}`,
                    simulated: true
                });
            }, 2000);
        });
    }

    simulateAdCampaign(campaignData) {
        console.log(`🔄 Simulating Twitter ad campaign:`);
        console.log(`   Campaign: ${campaignData.campaignName}`);
        console.log(`   Budget: $${campaignData.budget}`);
        
        return new Promise(resolve => {
            setTimeout(() => {
                resolve({
                    success: true,
                    campaignId: `tw_campaign_sim_${Date.now()}`,
                    simulated: true
                });
            }, 1200);
        });
    }

    async createIndustrySpecificPosts(industry) {
        const posts = {
            factories: {
                content: '🏭 Manufacturing plants need reliable diesel fuel! Premium quality, on-time delivery, competitive rates. Keep production running smoothly. #Manufacturing #DieselFuel #IndustrialSupply',
                hashtags: ['Manufacturing', 'DieselFuel', 'IndustrialSupply', 'Malaysia']
            },
            estates: {
                content: '🌾 Agricultural estates! Specialized diesel fuel for farming operations. Rural delivery, flexible scheduling, competitive rates. Keep equipment running! #Agriculture #FarmFuel #DieselSupply',
                hashtags: ['Agriculture', 'FarmFuel', 'DieselSupply', 'Estate']
            },
            shipyards: {
                content: '⚓ Marine diesel fuel for shipyards! Premium quality, prompt delivery to ports. Serving maritime industry across Malaysia. #Marine #Shipyard #DieselFuel',
                hashtags: ['Marine', 'Shipyard', 'DieselFuel', 'Maritime']
            },
            contractors: {
                content: '🏗️ Construction contractors! On-site diesel fuel delivery for construction sites. Flexible scheduling, competitive rates. Keep projects moving! #Construction #DieselFuel #Contractor',
                hashtags: ['Construction', 'DieselFuel', 'Contractor', 'Building']
            }
        };

        const postData = posts[industry] || posts.factories;
        
        return this.createPost({
            ...postData,
            link: `http://localhost:3000/diesel-supply?source=twitter&industry=${industry}`
        });
    }

    async testConnection() {
        if (!this.bearerToken) {
            return { success: false, error: 'Bearer token not configured' };
        }

        try {
            const response = await axios.get(
                `${this.baseURL}/users/me`,
                {
                    headers: {
                        'Authorization': `Bearer ${this.bearerToken}`
                    }
                }
            );

            return { 
                success: true, 
                user_id: response.data.data.id,
                username: response.data.data.username
            };
        } catch (error) {
            console.error('❌ Twitter connection test failed:', error.message);
            return { success: false, error: error.message };
        }
    }
}

module.exports = TwitterService;
